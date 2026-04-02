package at.informatik.wiki.data.model;

import org.springframework.security.core.GrantedAuthority;

public enum UserRole implements GrantedAuthority {
    ADMIN,
    STUDENT;

    @Override
    public String getAuthority() {
        return toString();
    }
}
