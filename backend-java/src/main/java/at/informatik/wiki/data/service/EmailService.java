package at.informatik.wiki.data.service;

import at.informatik.wiki.controller.model.ContactDTO;
import at.informatik.wiki.data.model.FileModel;
import at.informatik.wiki.data.model.FolderModel;
import at.informatik.wiki.data.model.UserModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.mail.MessagingException;
import javax.mail.internet.MimeMessage;
import java.io.UnsupportedEncodingException;
import java.text.MessageFormat;
import java.util.List;

@Service
public class EmailService {
    @Autowired
    private JavaMailSender emailSender;

    @Value("${contact.mail.from}")
    private String mailFrom;

    @Value("${contact.mail.from.name}")
    private String mailFromName;

    @Value("${contact.mail.to}")
    private String mailTo;

    @Value("${contact.mail.subjecthead}")
    private String mailSubjectHead;

    @Value("${frontend.url}")
    private String frontendUrl;

    public void sendContactMail(MultipartFile file, ContactDTO contactData) throws MessagingException, UnsupportedEncodingException {
        MimeMessage message = emailSender.createMimeMessage();
        // true = multipart message
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(mailTo);
        helper.setFrom(mailFrom, mailFromName);
        helper.setReplyTo(contactData.getEmail());
        helper.setSubject(mailSubjectHead + " Anmeldung fehlgeschlagen");

        StringBuilder msg = new StringBuilder();
        msg.append("<ul>");
        msg.append("<li>Name: ").append(contactData.getName()).append("</li>");
        msg.append("<li>Email: ").append(contactData.getEmail()).append("</li>");
        msg.append("<li>C-Kennung: ").append(contactData.getcId()).append("</li>");
        msg.append("<li>Studienbestätigung: <i>siehe Anhang</i></li>");
        msg.append("</ul>");
        msg.append("<hr><br>");
        msg.append(contactData.getMessage().replace("\n", "<br>"));
        msg.append("<br><br><hr><br>");
        msg.append("Ende der Kontaktanfrage.<br><i>Die Antwort erfolgt auf die Email-Adresse der Kontaktperson.</i>");

        // true = text/html
        helper.setText(msg.toString(), true);

        helper.addAttachment("studienbestaetigung.pdf", file);

        emailSender.send(message);
    }

    public void sendFileUpdateMail(List<FileModel> files, UserModel user) throws MessagingException, UnsupportedEncodingException {
        MimeMessage message = emailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message);

        String newFilesText = MessageFormat.format("{0} neue Datei{1}", files.size(), files.size() > 1 ? "en" : "");
        String name = user== null ? "unknown" : user.getFirstName() + " " + user.getLastName();

        helper.setTo(mailTo);
        helper.setFrom(mailFrom, mailFromName);
        helper.setSubject(mailSubjectHead + " " + newFilesText);

        StringBuilder msg = new StringBuilder();
        msg.append("<h1>").append(name).append(" hat ").append(newFilesText).append(" hochgeladen:</h1>");
        msg.append("<ul>");

        for (FileModel file : files) {
            msg.append("<li>").append(getFullFileName(file)).append("</li>");
        }

        msg.append("</ul>");
        msg.append("<a href=\"").append(frontendUrl).append("/approve\">Überprüfen und Freigeben</a>");

        // true = text/html
        helper.setText(msg.toString(), true);
        emailSender.send(message);
    }

    private static String getFullFileName(FileModel fileModel) {
        FolderModel folder = fileModel.getFolder();
        String fileName = fileModel.getName();
        if (folder == null) return fileName;
        return getFullFolderName(folder) + fileName;
    }

    private static String getFullFolderName(FolderModel folderModel) {
        FolderModel parent = folderModel.getParent();
        String folderName = folderModel.getName() + " > ";
        if (parent == null) return folderName;
        return getFullFolderName(parent) + folderName;
    }

}
