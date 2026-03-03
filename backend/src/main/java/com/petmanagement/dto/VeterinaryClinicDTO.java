package com.petmanagement.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class VeterinaryClinicDTO {
    private Long id;
    private String name;
    private String description;
    private String address;
    private Double latitude;
    private Double longitude;
    private String phoneNumber;
    private String email;
    private Integer totalSlots;
    private Integer availableSlots;
    private BigDecimal balance;
    private Long veterinarianId;
    private String veterinarianName;
}
