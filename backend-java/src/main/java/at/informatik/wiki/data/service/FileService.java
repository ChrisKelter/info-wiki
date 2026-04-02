package at.informatik.wiki.data.service;

import at.informatik.wiki.controller.model.ApproveFiles;
import at.informatik.wiki.controller.model.Content;
import at.informatik.wiki.controller.model.ContentType;
import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;
import at.informatik.wiki.data.model.UserModel;
import at.informatik.wiki.data.model.UserRole;
import at.informatik.wiki.data.repository.FileRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class FileService {
    private final FileRepository fileRepository;
    private final FolderService folderService;
    private final AuthService authService;
    private final StorageService storageService;

    public FileService(FileRepository fileRepository,
                       FolderService folderService,
                       AuthService authService, @Lazy StorageService storageService)
    {
        this.fileRepository = fileRepository;
        this.folderService = folderService;
        this.authService = authService;
        this.storageService = storageService;
    }

    @PreAuthorize("isFullyAuthenticated()")
    public FileModel load(long id) {
        return fileRepository.findFirstById(id);
    }

    @PreAuthorize("isFullyAuthenticated()")
    public List<FileModel> loadRootFiles() {
        return fileRepository.findAllByFolderIsNull();
    }

    @PreAuthorize("isFullyAuthenticated()")
    public FileModel save(FileModel fileModel) {
        if (fileModel.getCreateDate() == null) {
            fileModel.setCreateDate(new Date());
            fileModel.setCreator(authService.getCurrentUser());
            fileModel.setApproved(authService.hasAuthority(UserRole.ADMIN));
        }

        fileModel.setUpdateDate(new Date());
        return fileRepository.save(fileModel);
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    public void remove(FileModel fileModel) {
        deleteFileInResource(fileModel);
        fileRepository.delete(fileModel);
    }

    private void deleteFileInResource(FileModel fileModel) {
        try {
            storageService.delete(fileModel.getFile());
        } catch (IOException e) {
            e.printStackTrace();
        }
    }

    @PreAuthorize("hasAnyAuthority('ADMIN')")
    public List<ApproveFiles> loadAllNotApproved() {
        return fileRepository.findAllByApprovedIs(false).stream()
                .map(f -> {
                    ApproveFiles file = new ApproveFiles();
                    file.setFile(f);
                    file.setBreadCrumb(folderService.loadBreadcrumb(f.getFolder().getId()));
                    return file;
                }).collect(Collectors.toList());
    }

    @PreAuthorize("hasAnyAuthority('ADMIN')")
    public long loadNumberOfNotApproved() {
        return fileRepository.countAllByApprovedIs(false);
    }

    public Collection<Content> convertToContent(Collection<FileModel> fileModelList) {
        if (fileModelList == null) {
            return new ArrayList<>();
        }

        UserModel currentUser = authService.getCurrentUser();
        return fileModelList.stream()
                .filter(f -> f.isApproved() || f.getCreator().equals(currentUser) || authService.hasAuthority(UserRole.ADMIN))
                .map(f -> new Content(f.getId(), f.getName(), f.isApproved(), ContentType.FILE, true))
                .collect(Collectors.toList());
    }

    public String generateUniqueFileName(FolderModel folderModel, String fileName, String extension) {
        int index = 1;
        String storeName = new String(fileName);
        while (folderService.fileNameExists(folderModel, storeName + "." + extension)) {
            storeName = fileName + "-" + index++;
        }
        return storeName + "." + extension;
    }

    public Collection<FileModel> filterApprovedFiles(Collection<FileModel> files) {
        if (files == null) {
            return new ArrayList<>();
        }

        return files.stream()
                .filter(FileModel::isApproved)
                .collect(Collectors.toList());
    }
}
