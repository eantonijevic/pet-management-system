package com.petmanagement.service;

import com.petmanagement.dto.AdoptionHistoryDTO;
import com.petmanagement.model.AdoptionHistory;
import com.petmanagement.repository.AdoptionHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdoptionHistoryService {
    
    private final AdoptionHistoryRepository adoptionHistoryRepository;
    
    @Transactional(readOnly = true)
    public Page<AdoptionHistoryDTO> getMyAdoptions(Long userId, Pageable pageable) {
        return adoptionHistoryRepository.findByAdopterIdOrderByAdoptedAtDesc(userId, pageable)
                .map(this::mapToDto);
    }
    
    @Transactional(readOnly = true)
    public Page<AdoptionHistoryDTO> getClinicAdoptions(Long clinicId, Pageable pageable) {
        return adoptionHistoryRepository.findByClinicIdOrderByAdoptedAtDesc(clinicId, pageable)
                .map(this::mapToDto);
    }
    
    private AdoptionHistoryDTO mapToDto(AdoptionHistory history) {
        AdoptionHistoryDTO dto = new AdoptionHistoryDTO();
        dto.setId(history.getId());
        dto.setAdopterId(history.getAdopter().getId());
        dto.setAdopterName(history.getAdopter().getFirstName() + " " + history.getAdopter().getLastName());
        dto.setAdopterEmail(history.getAdopter().getEmail());
        dto.setFlyerId(history.getFlyer().getId());
        dto.setFlyerTitle(history.getFlyer().getTitle());
        
        // Clinic is optional
        if (history.getClinic() != null) {
            dto.setClinicId(history.getClinic().getId());
            dto.setClinicName(history.getClinic().getName());
        }
        
        dto.setPetName(history.getPetName());
        dto.setPetType(history.getPetType());
        dto.setBreed(history.getBreed());
        dto.setNotes(history.getNotes());
        dto.setAdoptedAt(history.getAdoptedAt());
        
        return dto;
    }
}
