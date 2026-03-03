package com.petmanagement.service;

import com.petmanagement.dto.FlyerDTO;
import com.petmanagement.model.*;
import com.petmanagement.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FlyerService {
    
    private final FlyerRepository flyerRepository;
    private final UserRepository userRepository;
    private final PetRepository petRepository;
    private final VeterinaryClinicRepository clinicRepository;
    private final VeterinaryClinicService clinicService;
    private final NotificationService notificationService;
    private final GeocodingService geocodingService;
    
    @Transactional
    public FlyerDTO createFlyer(FlyerDTO dto, Long userId) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Flyer flyer = new Flyer();
        mapDtoToEntity(dto, flyer);
        flyer.setOwner(owner);
        flyer.setStatus(Flyer.FlyerStatus.ACTIVE);
        
        if (dto.getPetId() != null) {
            Pet pet = petRepository.findById(dto.getPetId())
                    .orElseThrow(() -> new RuntimeException("Pet not found"));
            flyer.setPet(pet);
        }
        
        if (dto.getClinicId() != null) {
            // Only veterinarians can associate flyers with clinics
            if (owner.getRole() != User.UserRole.VETERINARIAN) {
                throw new RuntimeException("Only veterinarians can associate flyers with clinics");
            }
            
            VeterinaryClinic clinic = clinicRepository.findById(dto.getClinicId())
                    .orElseThrow(() -> new RuntimeException("Clinic not found"));
            
            // Veterinarians can only use their own clinics
            if (!clinic.getVeterinarian().getId().equals(userId)) {
                throw new RuntimeException("You can only associate flyers with your own clinics");
            }
            
            flyer.setClinic(clinic);
            // Use clinic's location for the flyer
            flyer.setLocation(clinic.getAddress());
            flyer.setLatitude(clinic.getLatitude());
            flyer.setLongitude(clinic.getLongitude());
            // Consume a slot for this pet
            clinicService.updateSlots(dto.getClinicId(), 1);
        } else {
            // No clinic association - try to geocode location if coordinates not provided
            geocodeLocationIfNeeded(flyer);
        }
        
        flyer = flyerRepository.save(flyer);
        return mapEntityToDto(flyer);
    }
    
    @Transactional
    public FlyerDTO updateFlyer(Long id, FlyerDTO dto, Long userId) {
        Flyer flyer = flyerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        if (!flyer.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to update this flyer");
        }
        
        // Track old clinic and status for slot management
        Long oldClinicId = flyer.getClinic() != null ? flyer.getClinic().getId() : null;
        Flyer.FlyerStatus oldStatus = flyer.getStatus();
        
        mapDtoToEntity(dto, flyer);
        
        // Update clinic association and use clinic's location
        if (dto.getClinicId() != null) {
            User owner = flyer.getOwner();
            
            // Only veterinarians can associate flyers with clinics
            if (owner.getRole() != User.UserRole.VETERINARIAN) {
                throw new RuntimeException("Only veterinarians can associate flyers with clinics");
            }
            
            VeterinaryClinic clinic = clinicRepository.findById(dto.getClinicId())
                    .orElseThrow(() -> new RuntimeException("Clinic not found"));
            
            // Veterinarians can only use their own clinics
            if (!clinic.getVeterinarian().getId().equals(userId)) {
                throw new RuntimeException("You can only associate flyers with your own clinics");
            }
            
            flyer.setClinic(clinic);
            flyer.setLocation(clinic.getAddress());
            flyer.setLatitude(clinic.getLatitude());
            flyer.setLongitude(clinic.getLongitude());
            
            // Handle slot changes when clinic changes
            if (oldClinicId == null) {
                // Adding clinic - consume a slot only if flyer is still ACTIVE
                if (flyer.getStatus() == Flyer.FlyerStatus.ACTIVE) {
                    clinicService.updateSlots(dto.getClinicId(), 1);
                }
            } else if (!oldClinicId.equals(dto.getClinicId())) {
                // Changing clinics - release from old, consume in new (if ACTIVE)
                clinicService.releaseSlot(oldClinicId);
                if (flyer.getStatus() == Flyer.FlyerStatus.ACTIVE) {
                    clinicService.updateSlots(dto.getClinicId(), 1);
                }
            }
        } else {
            // Removing clinic association - release slot
            if (oldClinicId != null) {
                clinicService.releaseSlot(oldClinicId);
            }
            flyer.setClinic(null);
            // Try to geocode location if coordinates not provided
            geocodeLocationIfNeeded(flyer);
        }
        
        // Handle status change to RESOLVED - release slot if clinic is still associated
        if (oldStatus == Flyer.FlyerStatus.ACTIVE && 
            flyer.getStatus() == Flyer.FlyerStatus.RESOLVED && 
            flyer.getClinic() != null &&
            (oldClinicId != null && oldClinicId.equals(flyer.getClinic().getId()))) {
            // Status changed to RESOLVED and clinic stayed the same - release the slot
            clinicService.releaseSlot(flyer.getClinic().getId());
        }
        
        flyer = flyerRepository.save(flyer);
        return mapEntityToDto(flyer);
    }
    
    @Transactional
    public void deleteFlyer(Long id, Long userId) {
        Flyer flyer = flyerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        if (!flyer.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to delete this flyer");
        }
        
        // Release clinic slot if flyer was associated with a clinic
        if (flyer.getClinic() != null) {
            clinicService.releaseSlot(flyer.getClinic().getId());
        }
        
        flyerRepository.delete(flyer);
    }
    
    public FlyerDTO getFlyer(Long id) {
        Flyer flyer = flyerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        return mapEntityToDto(flyer);
    }
    
    public Page<FlyerDTO> getUserFlyers(Long userId, Flyer.FlyerStatus status, Pageable pageable) {
        if (status != null) {
            return flyerRepository.findByOwnerIdAndStatus(userId, status, pageable)
                    .map(this::mapEntityToDto);
        }
        return flyerRepository.findByOwnerId(userId, pageable)
                .map(this::mapEntityToDto);
    }
    
    public Page<FlyerDTO> searchFlyers(Specification<Flyer> spec, Pageable pageable) {
        return flyerRepository.findAll(spec, pageable)
                .map(this::mapEntityToDto);
    }
    
    public Page<FlyerDTO> getNearbyFlyers(Double latitude, Double longitude, 
                                          Double radiusKm, Pageable pageable) {
        return flyerRepository.findNearbyFlyers(latitude, longitude, radiusKm, 
                        Flyer.FlyerStatus.ACTIVE, pageable)
                .map(this::mapEntityToDto);
    }
    
    @Transactional
    public void contactFlyerOwner(Long flyerId, String senderName, 
                                  String senderEmail, String message) {
        Flyer flyer = flyerRepository.findById(flyerId)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        notificationService.createFlyerContactNotification(flyer, senderName, senderEmail, message);
    }
    
    @Transactional
    public void resolveFlyerByPetId(Long petId, Long userId) {
        List<Flyer> flyers = flyerRepository.findByPetIdAndStatus(petId, Flyer.FlyerStatus.ACTIVE);
        
        for (Flyer flyer : flyers) {
            // Verify ownership
            if (flyer.getOwner().getId().equals(userId)) {
                // Release clinic slot if flyer is associated with a clinic
                if (flyer.getClinic() != null) {
                    clinicService.releaseSlot(flyer.getClinic().getId());
                }
                flyer.setStatus(Flyer.FlyerStatus.RESOLVED);
                flyerRepository.save(flyer);
            }
        }
    }
    
    private FlyerDTO mapEntityToDto(Flyer flyer) {
        FlyerDTO dto = new FlyerDTO();
        dto.setId(flyer.getId());
        dto.setTitle(flyer.getTitle());
        dto.setDescription(flyer.getDescription());
        dto.setType(flyer.getType());
        dto.setPetType(flyer.getPetType());
        dto.setBreed(flyer.getBreed());
        dto.setPetName(flyer.getPetName());
        dto.setAge(flyer.getAge());
        dto.setGender(flyer.getGender());
        dto.setLocation(flyer.getLocation());
        dto.setLatitude(flyer.getLatitude());
        dto.setLongitude(flyer.getLongitude());
        dto.setImageUrls(flyer.getImageUrls());
        dto.setStatus(flyer.getStatus());
        dto.setOwnerId(flyer.getOwner().getId());
        dto.setOwnerName(flyer.getOwner().getFirstName() + " " + flyer.getOwner().getLastName());
        dto.setPetId(flyer.getPet() != null ? flyer.getPet().getId() : null);
        dto.setClinicId(flyer.getClinic() != null ? flyer.getClinic().getId() : null);
        dto.setClinicName(flyer.getClinic() != null ? flyer.getClinic().getName() : null);
        dto.setLastSeenDate(flyer.getLastSeenDate());
        dto.setContactEmail(flyer.getContactEmail());
        dto.setContactPhone(flyer.getContactPhone());
        dto.setPostedToTwitter(flyer.getPostedToTwitter());
        dto.setPostedToFacebook(flyer.getPostedToFacebook());
        dto.setCreatedAt(flyer.getCreatedAt());
        dto.setUpdatedAt(flyer.getUpdatedAt());
        return dto;
    }
    
    private void mapDtoToEntity(FlyerDTO dto, Flyer flyer) {
        flyer.setTitle(dto.getTitle());
        flyer.setDescription(dto.getDescription());
        flyer.setType(dto.getType());
        flyer.setPetType(dto.getPetType());
        flyer.setBreed(dto.getBreed());
        flyer.setPetName(dto.getPetName());
        flyer.setAge(dto.getAge());
        flyer.setGender(dto.getGender());
        flyer.setLocation(dto.getLocation());
        flyer.setLatitude(dto.getLatitude());
        flyer.setLongitude(dto.getLongitude());
        if (dto.getImageUrls() != null) {
            flyer.setImageUrls(dto.getImageUrls());
        }
        if (dto.getStatus() != null) {
            flyer.setStatus(dto.getStatus());
        }
        flyer.setLastSeenDate(dto.getLastSeenDate());
        flyer.setContactEmail(dto.getContactEmail());
        flyer.setContactPhone(dto.getContactPhone());
    }
    
    /**
     * Attempt to geocode the flyer's location if coordinates are not already provided
     */
    private void geocodeLocationIfNeeded(Flyer flyer) {
        // Only geocode if we have a location but no coordinates
        if (flyer.getLocation() != null && !flyer.getLocation().trim().isEmpty()
                && (flyer.getLatitude() == null || flyer.getLongitude() == null)) {
            try {
                GeocodingService.GeocodingResult result = geocodingService.geocode(flyer.getLocation());
                if (result != null) {
                    flyer.setLatitude(result.getLatitude());
                    flyer.setLongitude(result.getLongitude());
                }
            } catch (Exception e) {
                // Geocoding failed - that's okay, flyer will just not appear on map
                // Log at debug level to avoid cluttering logs
            }
        }
    }
}
