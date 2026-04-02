package at.informatik.wiki.controller;

import at.informatik.wiki.controller.model.ApproveFiles;
import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;
import at.informatik.wiki.data.model.UserRole;
import at.informatik.wiki.data.service.*;
import org.apache.commons.io.FilenameUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.mail.MessagingException;
import java.io.IOException;
import java.io.UnsupportedEncodingException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@RestController
public class FileController {
    private static final Logger logger = LoggerFactory.getLogger(FileController.class);

    private final FolderService folderService;
    private final FileService fileService;
    private final StorageService storageService;
    private final SimpMessagingTemplate socketMessageTemplate;
    private final EmailService emailService;
    private final AuthService authService;

    public FileController(FolderService folderService, FileService fileService, StorageService storageService, SimpMessagingTemplate socketMessageTemplate, EmailService emailService, AuthService authService) {
        this.folderService = folderService;
        this.fileService = fileService;
        this.storageService = storageService;
        this.socketMessageTemplate = socketMessageTemplate;
        this.emailService = emailService;
        this.authService = authService;
    }

    @PostMapping("/secured/file/create")
    public FileModel createFile(@RequestParam("file") MultipartFile rawFile,
                                @RequestParam("name") String name,
                                @RequestParam("folderId") long folderId) throws IOException
    {
        FolderModel folderModel = folderService.load(folderId);

        if (folderModel != null && rawFile != null) {
            String file = storageService.store(rawFile);
            String extension = FilenameUtils.getExtension(rawFile.getOriginalFilename());
            String rawName = FilenameUtils.getBaseName(rawFile.getOriginalFilename());

            String tmpName = name == null || name.equals("null") ? rawName : name;
            String storeName = fileService.generateUniqueFileName(folderModel, tmpName, extension);

            FileModel saveFile = new FileModel();
            saveFile.setFile(file);
            saveFile.setFolder(folderModel);
            saveFile.setName(storeName);
            saveFile = fileService.save(saveFile);
            // send socket message to refresh
            sendUpdateMessageViaSocket();
            sendUpdateMessageViaMail(Collections.singletonList(saveFile));
            return saveFile;
        }
        return null;
    }

    @PostMapping("/secured/file/multiple/create")
    public List<FileModel> createMultipleFiles(@RequestParam("files[]") List<MultipartFile> rawFiles,
                                               @RequestParam("folderId") long folderId) throws IOException
    {
        FolderModel folderModel = folderService.load(folderId);
        if (folderModel != null && rawFiles != null) {
            List<FileModel> savedFiles = new ArrayList<>();
            for (MultipartFile rawFile : rawFiles) {
                String file = storageService.store(rawFile);
                String extension = FilenameUtils.getExtension(rawFile.getOriginalFilename());
                String rawName = FilenameUtils.getBaseName(rawFile.getOriginalFilename());
                String storeName = this.fileService.generateUniqueFileName(folderModel, rawName, extension);

                FileModel saveFile = new FileModel();
                saveFile.setFile(file);
                saveFile.setFolder(folderModel);
                saveFile.setName(storeName);
                savedFiles.add(fileService.save(saveFile));
            }
            sendUpdateMessageViaSocket();
            sendUpdateMessageViaMail(savedFiles);
            return savedFiles;
        }
        return null;
    }

    @PutMapping("/admin/file/update")
    public FileModel updateFile(@RequestBody FileModel updateFile) {
        FileModel saveFile = fileService.load(updateFile.getId());
        if (saveFile != null && saveFile.getName() != null) {
            String extension = FilenameUtils.getExtension(saveFile.getFile());
            if (!saveFile.getName().equals(updateFile.getName())) {
                String rawName = FilenameUtils.getBaseName(updateFile.getName());
                String storeName = fileService.generateUniqueFileName(saveFile.getFolder(), rawName, extension);
                saveFile.setName(storeName);
            }

            boolean oldStatus = saveFile.isApproved();
            saveFile.setApproved(updateFile.isApproved());
            saveFile = fileService.save(saveFile);

            if (oldStatus != updateFile.isApproved()) {
                sendUpdateMessageViaSocket();
            }
            return saveFile;
        }
        return null;
    }

    @DeleteMapping("/admin/file/remove")
    public boolean removeFile(@RequestParam long fileId) {
        FileModel fileModel = fileService.load(fileId);
        if (fileModel != null) {
            if (!fileModel.isApproved()) {
                // send socket message to refresh
                sendUpdateMessageViaSocket();
            }

            fileService.remove(fileModel);
            return true;
        }

        return false;
    }

    @GetMapping("/admin/file/notApproved")
    public List<ApproveFiles> loadNotApprovedFiles() {
        return fileService.loadAllNotApproved();
    }

    @GetMapping("/admin/file/notApproved/count")
    public long loadNumberNotApprovedFiles() {
        return fileService.loadNumberOfNotApproved();
    }

    @PutMapping("/admin/files/approve")
    public boolean approveFiles(@RequestBody List<FileModel> files) {
        if (files != null) {
            for (FileModel file : files) {
                FileModel loadedFile = fileService.load(file.getId());
                if (loadedFile != null) {
                    loadedFile.setApproved(true);
                    fileService.save(loadedFile);
                }
            }
            sendUpdateMessageViaSocket();
            return true;
        }
        return false;
    }

    @PutMapping("/admin/files/remove")
    public boolean removeFiles(@RequestBody List<FileModel> files) {
        if (files != null) {
            for (FileModel file : files) {
                FileModel loadedFile = fileService.load(file.getId());
                if (loadedFile != null) {
                    fileService.remove(loadedFile);
                }
            }
            sendUpdateMessageViaSocket();
            return true;
        }
        return false;
    }

    private void sendUpdateMessageViaSocket() {
        // send socket message to refresh
        socketMessageTemplate.convertAndSend("/topic/NumberOfApproved", "update");
    }

    private void sendUpdateMessageViaMail(List<FileModel> files) {
        if (files.isEmpty()) return;
        if (authService.hasAuthority(UserRole.ADMIN)) return;
        try {
            emailService.sendFileUpdateMail(files, authService.getCurrentUser());
        } catch (MessagingException | UnsupportedEncodingException e) {
            logger.error("Could not send Upload Information Email");
            logger.error(e.getMessage());
            logger.error(Arrays.toString(e.getStackTrace()));
        }
    }
}
