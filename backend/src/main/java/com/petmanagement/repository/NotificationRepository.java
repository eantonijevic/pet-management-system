package com.petmanagement.repository;

import com.petmanagement.model.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    Page<Notification> findByRecipientIdOrderByCreatedAtDesc(Long recipientId, Pageable pageable);
    Long countByRecipientIdAndIsRead(Long recipientId, Boolean isRead);
    List<Notification> findByAdoptionRequestId(Long adoptionRequestId);
}
