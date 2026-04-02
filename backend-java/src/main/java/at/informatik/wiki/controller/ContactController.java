package at.informatik.wiki.controller;

import at.informatik.wiki.controller.model.ContactDTO;
import at.informatik.wiki.controller.util.ContactValidation;
import at.informatik.wiki.data.service.CaptchaService;
import at.informatik.wiki.data.service.EmailService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class ContactController {
    private final EmailService emailService;
    private final CaptchaService captchaService;
    public ContactController(EmailService emailService, CaptchaService captchaService) {
        this.emailService = emailService;
        this.captchaService = captchaService;
    }

    @PostMapping("/contact")
    public void sendContactMail(@RequestParam("file") MultipartFile rawFile,
                                @RequestParam("contactData")String rawContactData) {
        try {
            ObjectMapper objectMapper = new ObjectMapper();
            ContactDTO contactData = objectMapper.readValue(rawContactData, ContactDTO.class);

            if (!captchaService.validateToken(contactData.getToken())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Captcha verification failed");
            }

            if (!ContactValidation.validatePDF(rawFile)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The File is not an PDF");
            }

            if (!ContactValidation.isContactDTOValid(contactData)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The contact data is invalid");
            }

            try {
                emailService.sendContactMail(rawFile, contactData);
            }

            catch (Exception MailException) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Failed to send the mail");
            }
        }

        catch (Exception exception) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "failed to convert contactData to object", exception);
        }
    }
}
