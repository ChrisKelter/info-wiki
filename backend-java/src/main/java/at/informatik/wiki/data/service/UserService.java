package at.informatik.wiki.data.service;

import at.informatik.wiki.data.model.UploaderInfo;
import at.informatik.wiki.data.model.UserModel;
import at.informatik.wiki.data.model.UserRole;
import at.informatik.wiki.data.repository.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Set;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final FileService fileService;
    private final FolderService folderService;

    public UserService(UserRepository userRepository, @Lazy FileService fileService, @Lazy FolderService folderService) {
        this.userRepository = userRepository;
        this.fileService = fileService;
        this.folderService = folderService;
    }

    @PreAuthorize("isFullyAuthenticated()")
    public UserModel load(String username) {
        return userRepository.findFirstByUsername(username);
    }

    @PreAuthorize("hasAuthority('ADMIN')")
    public List<UserModel> allUsers() {
        return userRepository.findAll();
    }

    public UserModel create(UserModel user) {
        if (userRepository.findFirstByUsername(user.getUsername()) == null) {
            user.setCreateDate(new Date());
            return save(user);
        } else {
            throw new IllegalArgumentException("user already exists");
        }
    }

    @PreAuthorize("hasAuthority('ADMIN') or authentication.name eq #user.username")
    public UserModel save(UserModel user) {
        if (user.getCreateDate() == null) {
            user.setCreateDate(new Date());
        }

        user.setUpdateDate(new Date());
        return userRepository.save(user);
    }

    @PreAuthorize("hasAuthority('ADMIN') and authentication.name ne #user.username")
    public void remove(UserModel user) {
        setCreatorOfFilesAndFoldersToNull(user);
        userRepository.delete(user);
    }

    private void setCreatorOfFilesAndFoldersToNull(UserModel userModel) {
        try {
            userModel.getFolders().forEach(f -> {
                f.setCreator(null);
                this.folderService.save(f);
            });
            userModel.getFiles().forEach(f -> {
                f.setCreator(null);
                this.fileService.save(f);
            });
        } catch (Exception e) {
            e.printStackTrace();
        }

    }

    public Set<UserRole> loadRoleByUsername(String username) {
        if (userExistsAndIsEnabled(username)) {
            return userRepository.findFirstByUsername(username).getRoles();
        }
        return null;
    }

    public boolean userExists(String username) {
        UserModel userModel = userRepository.findFirstByUsername(username);
        return userModel != null;
    }

    public boolean userExistsAndIsEnabled(String username) {
        UserModel userModel = userRepository.findFirstByUsername(username);
        return userModel != null && userModel.isEnabled();
    }

    public List<UploaderInfo> getUploaders(Date startDate, Date endDate) {
        // adding 1 day to make range inclusive
        Calendar calendar = Calendar.getInstance();
        calendar.setTime(endDate);
        calendar.add(Calendar.DATE, 1);
        endDate = calendar.getTime();
        return userRepository.findUploaders(startDate, endDate);
    }
}

