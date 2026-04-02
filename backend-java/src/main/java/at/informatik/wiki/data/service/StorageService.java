package at.informatik.wiki.data.service;

import at.informatik.wiki.controller.model.Content;
import at.informatik.wiki.controller.model.ContentType;
import at.informatik.wiki.data.excpetions.FileNotFoundException;
import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;
import org.apache.commons.io.FilenameUtils;
import org.joda.time.DateTime;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.FileSystemUtils;
import org.springframework.web.multipart.MultipartFile;
import org.zeroturnaround.zip.ZipException;
import org.zeroturnaround.zip.ZipUtil;

import javax.annotation.PostConstruct;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;


/**
 * Service for storing, retrieving and deleting files
 *
 * @author Christopher Kelter
 * @version 1.1
 */
@Service
public class StorageService {
    private final Logger logger = LoggerFactory.getLogger(StorageService.class);

    private final FileService fileService;
    private final FolderService folderService;

    @Value("${storage.location}")
    private String rootLocationString;

    @Value("${storage.location.files}")
    private String filesLocationString;

    @Value("${storage.location.tmp}")
    private String tmpLocationString;

    @Value("${storage.init.delete}")
    private boolean initDelete;

    private Path rootLocation, filesLocation, tmpLocation;

    public StorageService(FileService fileService,
                          AuthService authService,
                          FolderService folderService) {
        this.fileService = fileService;
        this.folderService = folderService;
    }

    @PostConstruct
    public void postInit() {
        this.rootLocation = Paths.get(rootLocationString);
        this.filesLocation = Paths.get(rootLocationString + File.separator + filesLocationString);
        this.tmpLocation = Paths.get(rootLocationString + File.separator + tmpLocationString);
    }

    /**
     * Stores a new file in {@link StorageService#filesLocation} and returns stored name
     *
     * @param multipartFile is file to store
     * @return String
     * @throws IOException something is wrong
     */
    public String store(MultipartFile multipartFile) throws IOException {
        String extension = FilenameUtils.getExtension(multipartFile.getOriginalFilename());
        String timestamp = String.valueOf(System.currentTimeMillis());
        Path file = Files.createTempFile(filesLocation, timestamp+"-", "."+extension);
        InputStream input = multipartFile.getInputStream();
        Files.copy(input, file, StandardCopyOption.REPLACE_EXISTING);
        logger.info("Stored new file '{}'", file.getFileName().toString());
        return file.getFileName().toString();
    }

    /**
     * Loads file from  {@link StorageService#filesLocation}
     *
     * @param filename of file to load
     * @return Path
     */
    public Path load(String filename) {
        return this.filesLocation.resolve(filename);
    }

    public Resource loadAsResource(String fileName) throws FileNotFoundException {
        try {
            Path filePath = this.filesLocation.resolve(fileName);
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists()) {
                return resource;
            } else {
                throw new FileNotFoundException("File not found " + fileName);
            }
        } catch (MalformedURLException e) {
            throw new FileNotFoundException("File not found " + fileName);
        }
    }

    /**
     * Deletes file from {@link StorageService#filesLocation}
     *
     * @param filename of file to delete
     * @throws IOException something is wrong
     */
    public void delete(String filename) throws IOException {
        Files.delete(filesLocation.resolve(filename));
        logger.info("Deleted file '{}'", filename);
    }

    /**
     * Deletes all files from {@link StorageService#rootLocation}
     */
    public void deleteAll() {
        FileSystemUtils.deleteRecursively(rootLocation.toFile());
        logger.info("Deleted all files in '{}'", this.rootLocationString);
    }

    /**
     * Initialize {@link StorageService} and deletes all files form {@link StorageService#rootLocation} if
     * {@link StorageService#initDelete} is set to true and creates the directory {@link StorageService#rootLocation}
     * if it does not exist
     *
     * @throws IOException
     */
    public void initStorageService() throws IOException {
        if (initDelete) {
            deleteAll();
        }

        Files.createDirectories(rootLocation);
        Files.createDirectories(filesLocation);
        Files.createDirectories(tmpLocation);
        logger.info("Initialized StorageService");
    }

    public File createZip(FolderModel model) throws ZipException {
        try {
            Path tmpDir = Files.createTempDirectory(this.tmpLocation, model.getName() + "-");
            copyDirectories(model, tmpDir);
            File source = Paths.get(tmpDir.toString() + File.separator + model.getName()).toFile();
            File destination = Paths.get(tmpDir.toString() + ".zip").toFile();
            ZipUtil.pack(source, destination);
            FileSystemUtils.deleteRecursively(source);  //delete content in raw directory
            Files.delete(tmpDir);   // delete raw directory itself
            return destination;
        } catch (Exception e) {
            // Directory contains no file
            e.printStackTrace();
        }
        return null;
    }

    public File createZip(List<Content> selectedContent) throws ZipException {
        boolean oneContentToDownload = selectedContent.stream().anyMatch(f -> f.isDownloadable() && f.isApproved());
        if (!oneContentToDownload) {
            return null;
        }

        try {
            Path tmpDir = Files.createTempDirectory(this.tmpLocation, "");
            Path contentDir = Files.createTempDirectory(tmpDir, "");

            for (Content content : selectedContent) {
                if (content.isDownloadable() && content.isApproved()) {
                    if (content.getType().equals(ContentType.FOLDER)) {
                        FolderModel folderModel = this.folderService.load(content.getId());
                        copyDirectories(folderModel, contentDir);
                    }

                    else if (content.getType().equals(ContentType.FILE)) {
                        FileModel fileModel = this.fileService.load(content.getId());
                        Path source = load(fileModel.getFile());
                        Path destination = Paths.get(contentDir.toString() + File.separator + fileModel.getName());
                        Files.copy(source, destination);
                    }
                }
            }

            File source = contentDir.toFile();
            File destination = Paths.get(tmpDir.toString() + ".zip").toFile();
            ZipUtil.pack(source, destination);
            FileSystemUtils.deleteRecursively(source);  //delete content in raw directory
            Files.delete(tmpDir);   // delete raw directory itself
            return destination;
        } catch (IOException e) {
            e.printStackTrace();
        }
        return null;
    }

    private void copyDirectories(FolderModel model, Path target) throws IOException {
        if (model != null) {
            List<FileModel> files = new ArrayList<>(fileService.filterApprovedFiles(model.getFiles()));
            if (files.size() > 0) {
                Path newDirectory = Paths.get(target + "/" + model.getName());
                Files.createDirectories(newDirectory);
                for (FileModel fileModel : files) {
                    Path source = load(fileModel.getFile());
                    Path destination = Paths.get(target + "/" + model.getName() + "/" + fileModel.getName());
                    Files.copy(source, destination);
                }
            }


            for (FolderModel folderModel : model.getFolders()) {
                copyDirectories(folderModel, Paths.get(target + "/" + model.getName()));
            }
        }
    }
}

