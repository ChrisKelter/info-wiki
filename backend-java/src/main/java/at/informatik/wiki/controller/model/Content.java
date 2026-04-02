package at.informatik.wiki.controller.model;

public class Content {
    private long id;
    private String name;
    private ContentType type;
    private boolean approved;
    private boolean downloadable;
    public Content() {

    }

    public Content(long id, String name, boolean approved, ContentType type, boolean downloadable) {
        this.id = id;
        this.name = name;
        this.type = type;
        this.approved = approved;
        this.downloadable = downloadable;
    }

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

    public ContentType getType() {
        return type;
    }

    public void setType(ContentType type) {
        this.type = type;
    }

    public boolean isApproved() {
        return approved;
    }

    public void setApproved(boolean approved) {
        this.approved = approved;
    }

    public boolean isDownloadable() {
        return downloadable;
    }

    public void setDownloadable(boolean downloadable) {
        this.downloadable = downloadable;
    }
}
