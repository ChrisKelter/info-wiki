package at.informatik.wiki.data.repository;

import at.informatik.wiki.data.model.FileModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FileRepository extends JpaRepository<FileModel, Long> {
    FileModel findFirstById(long id);

    List<FileModel> findAllByFolderIsNull();

    List<FileModel> findAllByApprovedIs(boolean is);

    long countAllByApprovedIs(boolean is);
}
