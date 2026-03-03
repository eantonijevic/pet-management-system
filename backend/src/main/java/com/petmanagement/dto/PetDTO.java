package com.petmanagement.dto;

import com.petmanagement.model.Pet;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PetDTO {
    private Long id;
    
    @NotBlank(message = "Pet name is required")
    private String name;
    
    @NotNull(message = "Pet type is required")
    private Pet.PetType type;
    
    private String breed;
    
    private Integer age;
    
    private Pet.Gender gender;
    
    private String description;
    
    private String color;
    
    private Double weight;
    
    private String microchipNumber;
    
    private String medicalHistory;
    
    private String imageUrl;
    
    private Long ownerId;
    
    private Boolean isLost;
}
