package at.informatik.wiki.controller;

import at.informatik.wiki.data.model.UploaderInfo;
import at.informatik.wiki.data.model.UserModel;
import at.informatik.wiki.data.service.AuthService;
import at.informatik.wiki.data.service.UserService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;

@RestController
public class UserController {
    private final AuthService authService;
    private final UserService userService;

    public UserController(AuthService authService, UserService userService) {
        this.authService = authService;
        this.userService = userService;
    }

    @GetMapping("/secured/user/current")
    public UserModel currentUser() {
        return authService.getCurrentUser();
    }

    @GetMapping("/admin/user/all")
    public List<UserModel> loadAllUsers() {
        return userService.allUsers();
    }

    @PutMapping("/admin/user/update")
    public UserModel updateUser(@RequestBody UserModel updateUser) {
        UserModel saveUser = userService.load(updateUser.getUsername());
        if (saveUser != null) {
            saveUser.setEnabled(updateUser.isEnabled());
            saveUser.setEmail(updateUser.getEmail());
            saveUser.setRoles(updateUser.getRoles());
            saveUser.setFirstName(updateUser.getFirstName());
            saveUser.setLastName(updateUser.getLastName());

            return userService.save(saveUser);
        }

        return null;
    }

    @DeleteMapping("/admin/user/remove")
    public boolean removeUser(@RequestParam String username) {
        UserModel userModel = userService.load(username);
        if (userModel != null) {
            userService.remove(userModel);
            return true;
        }

        return false;
    }

    @GetMapping("/admin/user/uploaders")
    public List<UploaderInfo> uploaders(@RequestParam @DateTimeFormat(pattern = "dd.MM.yyyy") Date startDate,
                                        @RequestParam @DateTimeFormat(pattern = "dd.MM.yyyy") Date endDate) {
        return userService.getUploaders(startDate, endDate);
    }
}
