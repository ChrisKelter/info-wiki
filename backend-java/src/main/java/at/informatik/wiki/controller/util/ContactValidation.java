package at.informatik.wiki.controller.util;

import at.informatik.wiki.controller.model.ContactDTO;
import org.apache.commons.io.FilenameUtils;
import org.apache.http.entity.ContentType;
import org.springframework.web.multipart.MultipartFile;

import javax.mail.internet.AddressException;
import javax.mail.internet.InternetAddress;
import java.util.Objects;

public class ContactValidation {
    public static boolean validatePDF(MultipartFile file) {
        return file.getSize() < 1000000 && Objects.requireNonNull(file.getContentType()).equalsIgnoreCase("application/pdf");

    }

    public static boolean isContactDTOValid(ContactDTO contactDTO) {
        return !isEmptyOrNull(contactDTO.getName()) && !isEmptyOrNull(contactDTO.getcId()) &&
                !isEmptyOrNull(contactDTO.getEmail()) && !isEmptyOrNull(contactDTO.getMessage()) &&
                !isEmptyOrNull(contactDTO.getToken()) && isValidEmailAddress(contactDTO.getEmail()) &&
                hasValidLength(contactDTO.getName(), 50) && hasValidLength(contactDTO.getEmail(), 50) &&
                hasValidLength(contactDTO.getcId(), 15) && hasValidLength(contactDTO.getMessage(), 500);
    }

    public static boolean isValidEmailAddress(String email) {
        try {
            InternetAddress emailAddr = new InternetAddress(email);
            emailAddr.validate();
            return true;
        }

        catch (AddressException ex) {
            return false;
        }
    }

    public static boolean hasValidLength(String str, int maxLength) {
        return str.length() <= maxLength;
    }

    public static boolean isEmptyOrNull(String str) {
        return (str == null || str.trim().isEmpty());
    }
}
