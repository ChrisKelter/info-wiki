package at.informatik.wiki.data.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import javax.persistence.*;
import java.util.Date;
import java.util.Set;

@Entity
public class FolderModel {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private long id;
    private String name;
    @JsonIgnore
    @ManyToOne
    private FolderModel parent;

    @Temporal(TemporalType.TIMESTAMP)
    private Date createDate;
    @Temporal(TemporalType.TIMESTAMP)
    private Date updateDate;
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    private UserModel creator;

    @OneToMany(mappedBy = "parent", orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<FolderModel> folders;
    @OneToMany(mappedBy = "folder", orphanRemoval = true, fetch = FetchType.LAZY)
    private Set<FileModel> files;

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public FolderModel getParent() {
        return parent;
    }

    public void setParent(FolderModel parent) {
        this.parent = parent;
    }

    public Set<FolderModel> getFolders() {
        return folders;
    }

    public void setFolders(Set<FolderModel> folders) {
        this.folders = folders;
    }

    public Set<FileModel> getFiles() {
        return files;
    }

    public void setFiles(Set<FileModel> files) {
        this.files = files;
    }

    public Date getCreateDate() {
        return createDate;
    }

    public void setCreateDate(Date createDate) {
        this.createDate = createDate;
    }

    public Date getUpdateDate() {
        return updateDate;
    }

    public void setUpdateDate(Date updateDate) {
        this.updateDate = updateDate;
    }

    public UserModel getCreator() {
        return creator;
    }

    public void setCreator(UserModel creator) {
        this.creator = creator;
    }
}
