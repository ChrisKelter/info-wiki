package at.informatik.wiki.data.repository;

import at.informatik.wiki.data.model.UploaderInfo;
import at.informatik.wiki.data.model.UserModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Date;
import java.util.List;

public interface UserRepository extends JpaRepository<UserModel, String> {
    UserModel findFirstByUsername(String username);

    @Query("select u as user, count(f) as count from FileModel f INNER JOIN f.creator u where f.approved = true and f.createDate between :startDate and :endDate group by u")
    List<UploaderInfo> findUploaders(@Param("startDate") Date startDate, @Param("endDate") Date endDate);
}
