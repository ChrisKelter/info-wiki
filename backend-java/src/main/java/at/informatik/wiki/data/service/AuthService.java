package at.informatik.wiki.data.service;

import at.informatik.wiki.data.model.UserModel;
import at.informatik.wiki.data.model.UserRole;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserService userService;

    public AuthService(UserService userService) {
        this.userService = userService;
    }

    public String getCurrentUsername() {
        if (!isAuthenticated()) {
            return "";
        }

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth.getName();
    }

    public UserModel getCurrentUser() {
        if (!isAuthenticated()) {
            return null;
        }

        return userService.load(getCurrentUsername());
    }

    public boolean isAuthenticated() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null) {
            return auth.isAuthenticated() && !auth.getName().equals("anonymousUser");
        } else {
            return false;
        }
    }

    public boolean hasAuthority(UserRole role) {
        if (!isAuthenticated()) {
            return false;
        }

        UserModel user = getCurrentUser();
        return user.getRoles().contains(role);
    }

}
