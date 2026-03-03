package com.petmanagement.dto;

import com.petmanagement.model.Notification;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class NotificationDTO {
    private Long id;
    private String title;
    private String message;
    private Notification.NotificationType type;
    private Long flyerId;
    private Long adoptionRequestId;
    private Boolean isRead;
    private String senderName;
    private String senderEmail;
    private LocalDateTime createdAt;
}
