package com.petmanagement.service;

import com.petmanagement.dto.AdoptionStatDTO;
import com.petmanagement.dto.VeterinaryClinicDTO;
import com.petmanagement.model.AdoptionRequest;
import com.petmanagement.model.User;
import com.petmanagement.model.VeterinaryClinic;
import com.petmanagement.repository.AdoptionRequestRepository;
import com.petmanagement.repository.UserRepository;
import com.petmanagement.repository.VeterinaryClinicRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VeterinaryClinicService {
    
    private final VeterinaryClinicRepository clinicRepository;
    private final UserRepository userRepository;
    private final AdoptionRequestRepository adoptionRequestRepository;
    
    @Transactional
    public VeterinaryClinicDTO createClinic(VeterinaryClinicDTO dto, Long veterinarianId) {
        User veterinarian = userRepository.findById(veterinarianId)
                .orElseThrow(() -> new RuntimeException("Veterinarian not found"));
        
        if (veterinarian.getRole() != User.UserRole.VETERINARIAN) {
            throw new RuntimeException("User is not a veterinarian");
        }
        
        // Removed restriction - veterinarians can now create multiple clinics
        
        // Validate available slots
        if (dto.getAvailableSlots() != null && dto.getAvailableSlots() > dto.getTotalSlots()) {
            throw new RuntimeException("Available slots cannot exceed total slots");
        }
        
        VeterinaryClinic clinic = new VeterinaryClinic();
        mapDtoToEntity(dto, clinic);
        clinic.setVeterinarian(veterinarian);
        clinic.setBalance(BigDecimal.ZERO);
        
        // Use provided availableSlots, or default to totalSlots if not specified
        if (dto.getAvailableSlots() != null) {
            clinic.setAvailableSlots(dto.getAvailableSlots());
        } else {
            clinic.setAvailableSlots(dto.getTotalSlots());
        }
        
        clinic = clinicRepository.save(clinic);
        return mapEntityToDto(clinic);
    }
    
    @Transactional
    public VeterinaryClinicDTO updateClinic(Long id, VeterinaryClinicDTO dto, Long veterinarianId) {
        VeterinaryClinic clinic = clinicRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        if (!clinic.getVeterinarian().getId().equals(veterinarianId)) {
            throw new RuntimeException("Unauthorized to update this clinic");
        }
        
        // Validate available slots
        if (dto.getAvailableSlots() != null && dto.getAvailableSlots() > dto.getTotalSlots()) {
            throw new RuntimeException("Available slots cannot exceed total slots");
        }
        
        Integer oldTotal = clinic.getTotalSlots();
        Integer oldAvailable = clinic.getAvailableSlots();
        Integer newTotal = dto.getTotalSlots();
        
        mapDtoToEntity(dto, clinic);
        
        // If availableSlots is explicitly provided in DTO, use it
        if (dto.getAvailableSlots() != null) {
            clinic.setAvailableSlots(dto.getAvailableSlots());
        } else {
            // Only auto-adjust available slots if total slots changed
            if (!oldTotal.equals(newTotal)) {
                int difference = newTotal - oldTotal;
                clinic.setAvailableSlots(Math.max(0, oldAvailable + difference));
            }
        }
        
        clinic = clinicRepository.save(clinic);
        return mapEntityToDto(clinic);
    }
    
    public VeterinaryClinicDTO getClinic(Long id) {
        VeterinaryClinic clinic = clinicRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        return mapEntityToDto(clinic);
    }
    
    public VeterinaryClinicDTO getClinicByVeterinarian(Long veterinarianId) {
        VeterinaryClinic clinic = clinicRepository.findByVeterinarianId(veterinarianId)
                .orElseThrow(() -> new RuntimeException("Clinic not found for this veterinarian"));
        return mapEntityToDto(clinic);
    }
    
    public List<VeterinaryClinicDTO> getAllClinicsByVeterinarian(Long veterinarianId) {
        return clinicRepository.findAllByVeterinarianId(veterinarianId)
                .stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }
    
    public Page<VeterinaryClinicDTO> getAllClinics(Pageable pageable) {
        return clinicRepository.findAll(pageable)
                .map(this::mapEntityToDto);
    }
    
    public List<VeterinaryClinicDTO> findNearbyWithSlots(Double latitude, Double longitude, Double radiusKm) {
        List<VeterinaryClinic> nearbyClinics = clinicRepository.findNearby(latitude, longitude, radiusKm);
        return nearbyClinics.stream()
                .map(this::mapEntityToDto)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public void updateSlots(Long clinicId, Integer usedSlots) {
        VeterinaryClinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        clinic.setAvailableSlots(Math.max(0, clinic.getAvailableSlots() - usedSlots));
        clinicRepository.save(clinic);
    }
    
    @Transactional
    public void releaseSlot(Long clinicId) {
        VeterinaryClinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        if (clinic.getAvailableSlots() < clinic.getTotalSlots()) {
            clinic.setAvailableSlots(clinic.getAvailableSlots() + 1);
            clinicRepository.save(clinic);
        }
    }
    
    @Transactional
    public void deleteClinic(Long id, Long veterinarianId) {
        VeterinaryClinic clinic = clinicRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        if (!clinic.getVeterinarian().getId().equals(veterinarianId)) {
            throw new RuntimeException("Unauthorized to delete this clinic");
        }
        
        clinicRepository.delete(clinic);
    }
    
    @Transactional
    public VeterinaryClinicDTO updateAvailability(Long id, int change, Long veterinarianId) {
        VeterinaryClinic clinic = clinicRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        if (!clinic.getVeterinarian().getId().equals(veterinarianId)) {
            throw new RuntimeException("Unauthorized to update this clinic");
        }
        
        int newAvailableSlots = clinic.getAvailableSlots() + change;
        
        // Validate: available slots must be between 0 and totalSlots
        if (newAvailableSlots < 0) {
            throw new RuntimeException("Available slots cannot be negative");
        }
        if (newAvailableSlots > clinic.getTotalSlots()) {
            throw new RuntimeException("Available slots cannot exceed total slots");
        }
        
        clinic.setAvailableSlots(newAvailableSlots);
        VeterinaryClinic saved = clinicRepository.save(clinic);
        
        return mapEntityToDto(saved);
    }
    
    @Transactional
    public void addBalance(Long clinicId, BigDecimal amount) {
        VeterinaryClinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        clinic.setBalance(clinic.getBalance().add(amount));
        clinicRepository.save(clinic);
    }
    
    private VeterinaryClinicDTO mapEntityToDto(VeterinaryClinic clinic) {
        VeterinaryClinicDTO dto = new VeterinaryClinicDTO();
        dto.setId(clinic.getId());
        dto.setName(clinic.getName());
        dto.setDescription(clinic.getDescription());
        dto.setAddress(clinic.getAddress());
        dto.setLatitude(clinic.getLatitude());
        dto.setLongitude(clinic.getLongitude());
        dto.setPhoneNumber(clinic.getPhoneNumber());
        dto.setEmail(clinic.getEmail());
        dto.setTotalSlots(clinic.getTotalSlots());
        dto.setAvailableSlots(clinic.getAvailableSlots());
        dto.setBalance(clinic.getBalance());
        dto.setVeterinarianId(clinic.getVeterinarian().getId());
        dto.setVeterinarianName(clinic.getVeterinarian().getFirstName() + " " + 
                clinic.getVeterinarian().getLastName());
        return dto;
    }
    
    private void mapDtoToEntity(VeterinaryClinicDTO dto, VeterinaryClinic clinic) {
        clinic.setName(dto.getName());
        clinic.setDescription(dto.getDescription());
        clinic.setAddress(dto.getAddress());
        clinic.setLatitude(dto.getLatitude());
        clinic.setLongitude(dto.getLongitude());
        clinic.setPhoneNumber(dto.getPhoneNumber());
        clinic.setEmail(dto.getEmail());
        clinic.setTotalSlots(dto.getTotalSlots());
    }
    
    @Transactional(readOnly = true)
    public List<AdoptionStatDTO> getAdoptionStatistics(Long clinicId, Long veterinarianId) {
        VeterinaryClinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        // Verify ownership
        if (!clinic.getVeterinarian().getId().equals(veterinarianId)) {
            throw new RuntimeException("Unauthorized access to clinic statistics");
        }
        
        // Get all accepted adoption requests for this clinic
        List<AdoptionRequest> acceptedRequests = adoptionRequestRepository
                .findByClinicIdAndStatus(clinicId, AdoptionRequest.AdoptionStatus.ACCEPTED, 
                        org.springframework.data.domain.PageRequest.of(0, 1000))
                .getContent();
        
        return acceptedRequests.stream()
                .map(this::mapToAdoptionStatDTO)
                .collect(Collectors.toList());
    }
    
    private AdoptionStatDTO mapToAdoptionStatDTO(AdoptionRequest request) {
        AdoptionStatDTO dto = new AdoptionStatDTO();
        dto.setId(request.getId());
        dto.setAdoptionDate(request.getRespondedAt());
        dto.setFlyerTitle(request.getFlyer().getTitle());
        
        // Pet information from flyer
        if (request.getFlyer().getPetType() != null) {
            dto.setPetName(request.getFlyer().getTitle());
            dto.setPetType(request.getFlyer().getPetType().name());
            dto.setPetBreed(request.getFlyer().getBreed());
            dto.setPetAge(request.getFlyer().getAge());
        }
        
        // Requester information
        dto.setRequesterName(request.getRequester().getFirstName() + " " + 
                request.getRequester().getLastName());
        dto.setRequesterEmail(request.getRequester().getEmail());
        
        return dto;
    }
}
