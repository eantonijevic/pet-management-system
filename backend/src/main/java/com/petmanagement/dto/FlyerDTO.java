package com.petmanagement.dto;

import com.petmanagement.model.Flyer;
import com.petmanagement.model.Pet;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class FlyerDTO {
    private Long id;
    
    @NotBlank(message = "Title is required")
    private String title;
    
    @NotBlank(message = "Description is required")
    private String description;
    
    @NotNull(message = "Flyer type is required")
    private Flyer.FlyerType type;
    
    private Pet.PetType petType;
    
    private String breed;
    
    private String petName;
    
    private Integer age;
    
    private Pet.Gender gender;
    
    @NotBlank(message = "Location is required")
    private String location;
    
    private Double latitude;
    
    private Double longitude;
    
    private List<String> imageUrls;
    
    private Flyer.FlyerStatus status;
    
    private Long ownerId;
    
    private String ownerName;
    
    private Long petId;
    
    private Long clinicId;
    
    private String clinicName;
    
    private LocalDateTime lastSeenDate;
    
    private String contactEmail;
    
    private String contactPhone;
    
    private Boolean postedToTwitter;
    
    private Boolean postedToFacebook;
    
    private LocalDateTime createdAt;
    
    private LocalDateTime updatedAt;
}
