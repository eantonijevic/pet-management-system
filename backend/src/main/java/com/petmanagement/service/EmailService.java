package com.petmanagement.service;

import com.petmanagement.model.AdoptionRequest;
import com.petmanagement.model.Flyer;
import com.petmanagement.model.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
    
    private final JavaMailSender mailSender;
    
    @Value("${app.base-url}")
    private String baseUrl;
    
    @Value("${app.frontend-url}")
    private String frontendUrl;
    
    @Value("${spring.mail.username:not-configured}")
    private String mailUsername;
    
    @Value("${spring.mail.host:smtp.gmail.com}")
    private String mailHost;
    
    @Value("${spring.mail.port:587}")
    private int mailPort;
    
    @Async
    public void sendFlyerContactEmail(User recipient, Flyer flyer, String senderName, 
                                      String senderEmail, String message) {
        log.info("🔵 Attempting to send flyer contact email to: {}", recipient.getEmail());
        log.debug("📧 Email config - Host: {}, Port: {}, Username: {}", mailHost, mailPort, mailUsername);
        
        try {
            SimpleMailMessage email = new SimpleMailMessage();
            email.setFrom(mailUsername);
            email.setTo(recipient.getEmail());
            email.setSubject("Someone contacted you about your flyer: " + flyer.getTitle());
            email.setText(String.format(
                    "Hello %s,\n\n" +
                    "%s (%s) has contacted you regarding your flyer '%s'.\n\n" +
                    "Message:\n%s\n\n" +
                    "View flyer: %s/flyers/%d\n\n" +
                    "Best regards,\n" +
                    "PetReunite Team",
                    recipient.getFirstName(),
                    senderName,
                    senderEmail,
                    flyer.getTitle(),
                    message,
                    frontendUrl,
                    flyer.getId()
            ));
            
            log.debug("📬 Sending email from {} to {}", mailUsername, recipient.getEmail());
            mailSender.send(email);
            log.info("✅ Email sent successfully to {}", recipient.getEmail());
        } catch (Exception e) {
            log.error("❌ Failed to send email to {}. Error: {}", recipient.getEmail(), e.getMessage());
            log.error("Stack trace:", e);
            throw new RuntimeException("Email sending failed: " + e.getMessage(), e);
        }
    }
    
    @Async
    public void sendAdoptionRequestEmail(AdoptionRequest request) {
        log.info("🔵 Attempting to send adoption request email for request ID: {}", request.getId());
        log.debug("📧 Email config - Host: {}, Port: {}, Username: {}", mailHost, mailPort, mailUsername);
        
        try {
            SimpleMailMessage email = new SimpleMailMessage();
            
            // Send to clinic if exists, otherwise to flyer owner
            String recipientEmail;
            if (request.getClinic() != null) {
                recipientEmail = request.getClinic().getEmail();
                log.info("📧 Recipient: Clinic email - {}", recipientEmail);
            } else {
                recipientEmail = request.getFlyer().getOwner().getEmail();
                log.info("📧 Recipient: Flyer owner email - {}", recipientEmail);
            }
            
            email.setFrom(mailUsername);
            email.setTo(recipientEmail);
            email.setSubject("New Adoption Request");
            email.setText(String.format(
                    "Hello,\n\n" +
                    "You have received a new adoption request from %s %s.\n\n" +
                    "Flyer: %s\n" +
                    "Message: %s\n\n" +
                    "View request: %s/adoptions\n\n" +
                    "Best regards,\n" +
                    "PetReunite Team",
                    request.getRequester().getFirstName(),
                    request.getRequester().getLastName(),
                    request.getFlyer().getTitle(),
                    request.getMessage(),
                    frontendUrl
            ));
            
            log.debug("📬 Sending adoption request email from {} to {}", mailUsername, recipientEmail);
            mailSender.send(email);
            log.info("✅ Adoption request email sent successfully to {}", recipientEmail);
        } catch (Exception e) {
            log.error("❌ Failed to send adoption request email. Error: {}", e.getMessage());
            log.error("Stack trace:", e);
            throw new RuntimeException("Email sending failed: " + e.getMessage(), e);
        }
    }
    
    @Async
    public void sendAdoptionResponseEmail(AdoptionRequest request, boolean accepted) {
        log.info("🔵 Attempting to send adoption response email to: {}", request.getRequester().getEmail());
        log.debug("📧 Email config - Host: {}, Port: {}, Username: {}", mailHost, mailPort, mailUsername);
        
        try {
            SimpleMailMessage email = new SimpleMailMessage();
            email.setFrom(mailUsername);
            email.setTo(request.getRequester().getEmail());
            email.setSubject(accepted ? "Adoption Request Accepted!" : "Adoption Request Update");
            
            String message = accepted ?
                    String.format(
                            "Congratulations %s!\n\n" +
                            "Your adoption request for '%s' has been accepted.\n\n" +
                            "The clinic will contact you soon with further details.\n\n" +
                            "Best regards,\n" +
                            "PetReunite Team",
                            request.getRequester().getFirstName(),
                            request.getFlyer().getTitle()
                    ) :
                    String.format(
                            "Hello %s,\n\n" +
                            "Unfortunately, your adoption request for '%s' was not approved.\n\n" +
                            "Reason: %s\n\n" +
                            "Please don't give up! There are many other animals waiting for a loving home.\n\n" +
                            "Best regards,\n" +
                            "PetReunite Team",
                            request.getRequester().getFirstName(),
                            request.getFlyer().getTitle(),
                            request.getRejectionReason()
                    );
            
            email.setText(message);
            log.debug("📬 Sending adoption response email from {} to {}", mailUsername, request.getRequester().getEmail());
            mailSender.send(email);
            log.info("✅ Adoption response email sent successfully to {}", request.getRequester().getEmail());
        } catch (Exception e) {
            log.error("❌ Failed to send adoption response email. Error: {}", e.getMessage());
            log.error("Stack trace:", e);
            throw new RuntimeException("Email sending failed: " + e.getMessage(), e);
        }
    }
}
