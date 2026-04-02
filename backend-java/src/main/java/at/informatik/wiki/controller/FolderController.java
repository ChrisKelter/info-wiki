package at.informatik.wiki.controller;

import at.informatik.wiki.controller.model.Content;
import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;
import at.informatik.wiki.data.service.FileService;
import at.informatik.wiki.data.service.FolderService;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
public class FolderController {
    private final FolderService folderService;
    private final FileService fileService;

    public FolderController(FolderService folderService, FileService fileService) {
        this.folderService = folderService;
        this.fileService = fileService;
    }

    @GetMapping("/secured/content")
    public List<Content> loadContent(@RequestParam(name = "id") long id) {
        FolderModel folderModel = folderService.load(id);
        if (folderModel != null) {
            List<Content> contents = new ArrayList<>(folderService.convertToContent(folderModel.getFolders()));
            contents.addAll(fileService.convertToContent(folderModel.getFiles()));
            return contents;
        }
        return null;
    }

    @GetMapping("/secured/content/root")
    public List<Content> loadContentRoot() {
        List<FolderModel> rootFolders = folderService.loadRootFolders();
        List<Content> contents = new ArrayList<>(folderService.convertToContent(rootFolders));
        contents.addAll(fileService.convertToContent(fileService.loadRootFiles()));
        return contents;
    }

    @GetMapping("/secured/folder")
    public FolderModel loadFolder(@RequestParam(name = "id") long id) {
        return folderService.load(id);
    }

    @GetMapping("/secured/folder/root/all")
    public List<FolderModel> loadRootFolders() {
        return folderService.loadRootFolders();
    }

    @GetMapping("/secured/folder/breadcrumb")
    public List<FolderModel> loadBreadcrumb(@RequestParam(name = "id") long id) {
        return folderService.loadBreadcrumb(id);
    }

    @PostMapping("/secured/folder/create")
    public FolderModel createFolder(@RequestBody FolderModel newFolder, @RequestParam(name = "parentId") long parentId) {
        FolderModel parent = folderService.load(parentId);

        if (parent != null && newFolder != null && folderService.validateFolderName(parent, newFolder.getName())) {
            FolderModel saveFolder = new FolderModel();
            saveFolder.setName(newFolder.getName());
            saveFolder.setParent(parent);
            return folderService.save(saveFolder);
        }

        return null;
    }


    @PostMapping("/admin/folder/move")
    public FolderModel move(@RequestParam(value = "files", required = false) List<Long> files,
                            @RequestParam(value = "folders", required = false) List<Long> folders,
                            @RequestParam(value = "destination") long destinationId)
    {
        FolderModel destination = folderService.load(destinationId);
        if (destination == null) {
            throw new IllegalArgumentException("Destination folder doesn not exist");
        }
        if (folders != null) {
            for (Long folderId : folders) {
                assert (folderId != destinationId); // can't move folder into itself
                assert (!isSubfolder(destination, folderId)); // can't move folder into subfolder of its own
                FolderModel folder = folderService.load(folderId);
                folder.setParent(destination);
                folderService.save(folder);
            }
        }
        if (files != null) {
            assert (destination.getParent() != null); // can't move files to root folder
            for (Long fileId : files) {
                FileModel fileModel = fileService.load(fileId);
                fileModel.setFolder(destination);
                fileService.save(fileModel);
            }
        }
        return destination;
    }

    /**
     * checks if the [folder] has a parent with [id] along the way to the root
     */
    private boolean isSubfolder(FolderModel folder, Long id) {
        FolderModel parent = folder.getParent();
        if (parent == null) return false;
        if (parent.getId() == id) return true;
        else return isSubfolder(parent, id);
    }

    @PostMapping("/secured/folder/root/create")
    public FolderModel createRootFolder(@RequestBody FolderModel newFolder) {
        if (newFolder != null && folderService.validateFolderName(null, newFolder.getName())) {
            FolderModel saveFolder = new FolderModel();
            saveFolder.setName(newFolder.getName());
            saveFolder.setParent(null);
            return folderService.save(saveFolder);
        }
        return null;
    }

    @PutMapping("/admin/folder/update")
    public FolderModel updateFolder(@RequestBody FolderModel updateFolder) {
        FolderModel saveFolder = folderService.load(updateFolder.getId());

        if (saveFolder != null && folderService.validateFolderName(updateFolder.getParent(), updateFolder.getName())) {
            saveFolder.setName(updateFolder.getName());
            return folderService.save(saveFolder);
        }
        return null;
    }

    @DeleteMapping("/admin/folder/remove")
    public boolean removeFolder(@RequestParam(name = "folderId") long folderId) {
        FolderModel folderModel = folderService.load(folderId);
        if (folderModel == null) {
            return false;
        } else {
            folderService.remove(folderModel);
            return true;
        }
    }
}
