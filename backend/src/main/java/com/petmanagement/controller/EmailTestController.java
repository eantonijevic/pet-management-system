package com.petmanagement.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class EmailTestController {
    
    private final JavaMailSender mailSender;
    
    @Value("${spring.mail.username:NOT_SET}")
    private String mailUsername;
    
    @Value("${spring.mail.password:NOT_SET}")
    private String mailPassword;
    
    @Value("${spring.mail.host:smtp.gmail.com}")
    private String mailHost;
    
    @Value("${spring.mail.port:587}")
    private int mailPort;
    
    @GetMapping("/email-config")
    public ResponseEntity<Map<String, Object>> getEmailConfig() {
        Map<String, Object> config = new HashMap<>();
        config.put("host", mailHost);
        config.put("port", mailPort);
        config.put("username", mailUsername);
        config.put("passwordSet", !mailPassword.equals("NOT_SET") && !mailPassword.isEmpty());
        config.put("passwordLength", mailPassword.equals("NOT_SET") ? 0 : mailPassword.length());
        
        log.info("📧 Email Configuration Check:");
        log.info("   Host: {}", mailHost);
        log.info("   Port: {}", mailPort);
        log.info("   Username: {}", mailUsername);
        log.info("   Password Set: {}", !mailPassword.equals("NOT_SET") && !mailPassword.isEmpty());
        log.info("   Password Length: {}", mailPassword.equals("NOT_SET") ? 0 : mailPassword.length());
        
        return ResponseEntity.ok(config);
    }
    
    @RequestMapping(value = "/send-test-email", method = {RequestMethod.GET, RequestMethod.POST})
    public ResponseEntity<Map<String, String>> sendTestEmail(@RequestParam String to) {
        Map<String, String> response = new HashMap<>();
        
        try {
            log.info("🧪 Testing email send to: {}", to);
            log.info("📧 Using config - Host: {}, Port: {}, From: {}", mailHost, mailPort, mailUsername);
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailUsername);
            message.setTo(to);
            message.setSubject("Test Email from Pet Management System");
            message.setText("This is a test email. If you received this, your email configuration is working correctly!\n\nTimestamp: " + System.currentTimeMillis());
            
            log.debug("📤 Attempting to send test email...");
            mailSender.send(message);
            
            log.info("✅ Test email sent successfully to {}", to);
            response.put("status", "success");
            response.put("message", "Test email sent successfully to " + to);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("❌ Failed to send test email to {}", to);
            log.error("Error message: {}", e.getMessage());
            log.error("Error type: {}", e.getClass().getName());
            log.error("Full stack trace:", e);
            
            response.put("status", "error");
            response.put("message", "Failed to send email: " + e.getMessage());
            response.put("errorType", e.getClass().getSimpleName());
            
            return ResponseEntity.status(500).body(response);
        }
    }
}
