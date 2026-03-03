package com.petmanagement.service;

import com.petmanagement.dto.NotificationDTO;
import com.petmanagement.model.*;
import com.petmanagement.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {
    
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;
    
    @Transactional
    public void createFlyerContactNotification(Flyer flyer, String senderName, 
                                               String senderEmail, String message) {
        Notification notification = new Notification();
        notification.setTitle("New Message about " + flyer.getTitle());
        notification.setMessage(message);
        notification.setType(Notification.NotificationType.FLYER_CONTACT);
        notification.setRecipient(flyer.getOwner());
        notification.setFlyer(flyer);
        notification.setSenderName(senderName);
        notification.setSenderEmail(senderEmail);
        notification.setIsRead(false);
        
        notificationRepository.save(notification);
        
        // Send email notification
        emailService.sendFlyerContactEmail(flyer.getOwner(), flyer, senderName, senderEmail, message);
    }
    
    @Transactional
    public void createAdoptionRequestNotification(AdoptionRequest request) {
        Notification notification = new Notification();
        notification.setTitle("New Adoption Request");
        notification.setMessage("You have received a new adoption request from " + 
                request.getRequester().getFirstName() + " " + request.getRequester().getLastName());
        notification.setType(Notification.NotificationType.ADOPTION_REQUEST);
        
        // Send to clinic veterinarian if clinic exists, otherwise to flyer owner
        if (request.getClinic() != null) {
            notification.setRecipient(request.getClinic().getVeterinarian());
        } else {
            notification.setRecipient(request.getFlyer().getOwner());
        }
        
        notification.setAdoptionRequest(request);
        notification.setIsRead(false);
        
        notificationRepository.save(notification);
        
        // Send email notification
        emailService.sendAdoptionRequestEmail(request);
    }
    
    @Transactional
    public void createAdoptionResponseNotification(AdoptionRequest request, boolean accepted) {
        Notification notification = new Notification();
        notification.setTitle(accepted ? "Adoption Request Accepted" : "Adoption Request Rejected");
        notification.setMessage(accepted ? 
                "Your adoption request has been accepted!" :
                "Your adoption request has been rejected. Reason: " + request.getRejectionReason());
        notification.setType(accepted ? 
                Notification.NotificationType.ADOPTION_ACCEPTED : 
                Notification.NotificationType.ADOPTION_REJECTED);
        notification.setRecipient(request.getRequester());
        notification.setAdoptionRequest(request);
        notification.setIsRead(false);
        
        notificationRepository.save(notification);
        
        // Send email notification
        emailService.sendAdoptionResponseEmail(request, accepted);
    }
    
    public Page<NotificationDTO> getUserNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::mapToDto);
    }
    
    public Long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientIdAndIsRead(userId, false);
    }
    
    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        if (!notification.getRecipient().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        
        notification.setIsRead(true);
        notificationRepository.save(notification);
    }
    
    @Transactional
    public void markAllAsRead(Long userId) {
        Page<Notification> notifications = notificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(userId, Pageable.unpaged());
        
        notifications.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(notifications);
    }
    
    @Transactional
    public void deleteNotification(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        
        if (!notification.getRecipient().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        
        notificationRepository.delete(notification);
    }
    
    private NotificationDTO mapToDto(Notification notification) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(notification.getId());
        dto.setTitle(notification.getTitle());
        dto.setMessage(notification.getMessage());
        dto.setType(notification.getType());
        dto.setFlyerId(notification.getFlyer() != null ? notification.getFlyer().getId() : null);
        dto.setAdoptionRequestId(notification.getAdoptionRequest() != null ? 
                notification.getAdoptionRequest().getId() : null);
        dto.setIsRead(notification.getIsRead());
        dto.setSenderName(notification.getSenderName());
        dto.setSenderEmail(notification.getSenderEmail());
        dto.setCreatedAt(notification.getCreatedAt());
        return dto;
    }
}
