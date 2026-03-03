package com.petmanagement.dto;

import com.petmanagement.model.Donation;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class DonationDTO {
    private Long id;
    private BigDecimal amount;
    private Long donorId;
    private String donorName;
    private String donorEmail;
    private Long clinicId;
    private String clinicName;
    private String message;
    private String transactionId;
    private Donation.DonationStatus status;
    private LocalDateTime createdAt;
}
