package at.informatik.wiki.controller;

import at.informatik.wiki.controller.model.Content;
import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;
import at.informatik.wiki.data.model.UserModel;
import at.informatik.wiki.data.model.UserRole;
import at.informatik.wiki.data.service.AuthService;
import at.informatik.wiki.data.service.FileService;
import at.informatik.wiki.data.service.FolderService;
import at.informatik.wiki.data.service.StorageService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.apache.tomcat.util.http.fileupload.IOUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.json.JacksonJsonParser;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.zeroturnaround.zip.ZipException;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Arrays;
import java.util.List;

import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@RestController
public class DownloadController {
    private static final Logger logger = LoggerFactory.getLogger(FileController.class);

    private final FolderService folderService;

    private final FileService fileService;

    private final StorageService storageService;

    private final AuthService authService;

    public DownloadController(FolderService folderService, FileService fileService, StorageService storageService, AuthService authService) {
        this.folderService = folderService;
        this.fileService = fileService;
        this.storageService = storageService;
        this.authService = authService;
    }


    @GetMapping(value = "/download/file/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable(name = "id") long id, HttpServletRequest request) {
        Resource resource;
        FileModel fileModel = fileService.load(id);
        try {
            if (!fileModel.isApproved()) {
                UserModel currentUser = authService.getCurrentUser();
                if (fileModel.getCreator() != currentUser && !authService.hasAuthority(UserRole.ADMIN)) {
                    throw new ResponseStatusException(FORBIDDEN, "You may not access this resource");
                }
            }
            resource = storageService.loadAsResource(fileModel.getFile());
        } catch (Exception e) {
            logger.error("Requested file not found!");
            throw new ResponseStatusException(NOT_FOUND, "Unable to find resource");
        }

        // Try to determine file's content type
        String contentType = null;
        try {
            contentType = request.getServletContext().getMimeType(resource.getFile().getAbsolutePath());
        } catch (IOException ex) {
            logger.info("Could not determine file type.");
        }
        // Fallback to the default content type if type could not be determined
        if (contentType == null) {
            contentType = "application/octet-stream";
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileModel.getName() + "\"")
                .body(resource);

    }

    @GetMapping("/download/folder/{id}")
    public void downloadFolder(@PathVariable long id, HttpServletRequest request, HttpServletResponse response) throws IOException {
        FolderModel folderModel = folderService.load(id);

        File zipFile = null;
        try {
            zipFile = storageService.createZip(folderModel);
        } catch (ZipException e) {
            e.printStackTrace();
        }

        if (zipFile != null) {
            // Try to determine file's content type
            String contentType = request.getServletContext().getMimeType(zipFile.getAbsolutePath());

            // Fallback to the default content type if type could not be determined
            if (contentType == null) {
                contentType = "application/octet-stream";
            }

            response.setContentType(contentType);
            response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + folderModel.getName() + ".zip\"");

            OutputStream out = response.getOutputStream();
            FileInputStream in = new FileInputStream(zipFile);

            IOUtils.copy(in, out);
            out.close();
            in.close();
            zipFile.delete();
        }
    }

    @GetMapping("/download/selectedContent")
    public void downloadFolder(@RequestParam(value = "selectedContent") String selectedContentString, HttpServletRequest request, HttpServletResponse response) throws IOException {
        ObjectMapper mapper = new ObjectMapper();
        List<Content> selectedContent = null;

        try {
            selectedContent = Arrays.asList(mapper.readValue(selectedContentString, Content[].class));
        }

        catch (Exception e) {
            e.printStackTrace();
        }

        if (selectedContent == null) {
            return;
        }

        File zipFile = null;
        try {
            zipFile = storageService.createZip(selectedContent);
        } catch (ZipException e) {
            e.printStackTrace();
        }

        if (zipFile != null) {
            // Try to determine file's content type
            String contentType = request.getServletContext().getMimeType(zipFile.getAbsolutePath());

            // Fallback to the default content type if type could not be determined
            if (contentType == null) {
                contentType = "application/octet-stream";
            }

            response.setContentType(contentType);
            response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + authService.getCurrentUser().getLastName() + "-" + zipFile.getName() + "\"");

            OutputStream out = response.getOutputStream();
            FileInputStream in = new FileInputStream(zipFile);

            IOUtils.copy(in, out);
            out.close();
            in.close();
            zipFile.delete();
        }
    }
}
