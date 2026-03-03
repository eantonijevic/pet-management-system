package com.petmanagement.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class DonationRequest {
    private Long clinicId;
    private BigDecimal amount;
    private String message;
}
