package at.informatik.wiki.data.service;

import at.informatik.wiki.controller.model.Content;
import at.informatik.wiki.controller.model.ContentType;
import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;
import at.informatik.wiki.data.repository.FolderRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class FolderService {
    private final FolderRepository folderRepository;
    private final AuthService authService;

    public FolderService(FolderRepository folderRepository, AuthService authService) {
        this.folderRepository = folderRepository;
        this.authService = authService;
    }

    @PreAuthorize("isFullyAuthenticated()")
    public FolderModel save(FolderModel folderModel) {
        if (folderModel.getCreateDate() == null) {
            folderModel.setCreateDate(new Date());
            folderModel.setCreator(authService.getCurrentUser());
        }

        folderModel.setUpdateDate(new Date());
        return folderRepository.save(folderModel);
    }

    public FolderModel load(long id) {
        return this.folderRepository.findFirstById(id);
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    public void remove(FolderModel folderModel) {
        this.folderRepository.delete(folderModel);
    }

    @PreAuthorize("isFullyAuthenticated()")
    public List<FolderModel> loadRootFolders() {
        return this.folderRepository.findAllByParentIsNull();
    }

    @PreAuthorize("isFullyAuthenticated()")
    public List<FolderModel> loadAll() {
        return this.folderRepository.findAll();
    }

    @PreAuthorize("isFullyAuthenticated()")
    public List<FolderModel> loadBreadcrumb(Long id) {
        FolderModel model = folderRepository.findFirstById(id);
        if (model == null) {
            return new ArrayList<>();
        }

        List<FolderModel> breadcrumb = new ArrayList<>();
        while (model.getParent() != null) {
            breadcrumb.add(model);
            model = model.getParent();
        }
        breadcrumb.add(model);
        Collections.reverse(breadcrumb);
        return breadcrumb;
    }

    @PreAuthorize("isFullyAuthenticated()")
    public boolean validateFolderName(FolderModel parent, String name) {
        if (name == null) {
            return false;
        }

        Collection<FolderModel> folders = parent == null ? loadRootFolders() : parent.getFolders();
        return folders.stream().noneMatch(f -> f.getName().equals(name));
    }

    public boolean fileNameExists(FolderModel folderModel, String fileName) {
        if (folderModel == null) {
            return false;
        }

        if (folderModel.getFiles() == null) {
            return false;
        }

        return folderModel.getFiles().stream().anyMatch(f -> f.getName().equals(fileName));
    }

    public Collection<Content> convertToContent(Collection<FolderModel> folderModels) {
        if (folderModels == null) {
            return new ArrayList<>();
        }

        return folderModels.stream()
                .map(f -> new Content(f.getId(), f.getName(), true, ContentType.FOLDER, isFolderDownloadable(f)))
                .collect(Collectors.toList());
    }

    public boolean isFolderDownloadable(FolderModel folderModel) {
        return folderModel.getFiles().stream().anyMatch(FileModel::isApproved) ||
                folderModel.getFolders().stream().anyMatch(this::isFolderDownloadable);
    }
}
