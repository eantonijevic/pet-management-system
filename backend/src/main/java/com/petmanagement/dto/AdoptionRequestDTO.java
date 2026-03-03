package com.petmanagement.dto;

import com.petmanagement.model.AdoptionRequest;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdoptionRequestDTO {
    private Long id;
    private Long requesterId;
    private String requesterName;
    private String requesterEmail;
    private Long flyerId;
    private String flyerTitle;
    private Long clinicId;
    private String clinicName;
    private String message;
    private AdoptionRequest.AdoptionStatus status;
    private String rejectionReason;
    private LocalDateTime respondedAt;
    private LocalDateTime createdAt;
}
