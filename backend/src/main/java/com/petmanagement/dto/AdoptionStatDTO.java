package com.petmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdoptionStatDTO {
    private Long id;
    private LocalDateTime adoptionDate;
    private String petName;
    private String petType;
    private String petBreed;
    private Integer petAge;
    private String requesterName;
    private String requesterEmail;
    private String flyerTitle;
}
