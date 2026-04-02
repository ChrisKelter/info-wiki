package at.informatik.wiki.controller.model;

import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;

import java.util.List;

public class ApproveFiles {
    private List<FolderModel> breadCrumb;
    private FileModel file;

    public List<FolderModel> getBreadCrumb() {
        return breadCrumb;
    }

    public void setBreadCrumb(List<FolderModel> breadCrumb) {
        this.breadCrumb = breadCrumb;
    }

    public FileModel getFile() {
        return file;
    }

    public void setFile(FileModel file) {
        this.file = file;
    }
}
