package at.informatik.wiki.data.repository;

import at.informatik.wiki.data.model.FolderModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FolderRepository extends JpaRepository<FolderModel, Long> {
    List<FolderModel> findAllByParentIsNull();

    FolderModel findFirstById(Long id);
}
