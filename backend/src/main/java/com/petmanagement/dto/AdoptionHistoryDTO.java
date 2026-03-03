package com.petmanagement.dto;

import com.petmanagement.model.Pet;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AdoptionHistoryDTO {
    private Long id;
    private Long adopterId;
    private String adopterName;
    private String adopterEmail;
    private Long flyerId;
    private String flyerTitle;
    private Long clinicId;
    private String clinicName;
    private String petName;
    private Pet.PetType petType;
    private String breed;
    private String notes;
    private LocalDateTime adoptedAt;
}
