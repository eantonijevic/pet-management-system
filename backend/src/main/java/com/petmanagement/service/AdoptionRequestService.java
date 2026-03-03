package com.petmanagement.service;

import com.petmanagement.dto.AdoptionRequestDTO;
import com.petmanagement.model.*;
import com.petmanagement.repository.AdoptionRequestRepository;
import com.petmanagement.repository.FlyerRepository;
import com.petmanagement.repository.UserRepository;
import com.petmanagement.repository.VeterinaryClinicRepository;
import com.petmanagement.repository.AdoptionHistoryRepository;
import com.petmanagement.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AdoptionRequestService {
    
    private final AdoptionRequestRepository adoptionRequestRepository;
    private final FlyerRepository flyerRepository;
    private final UserRepository userRepository;
    private final AdoptionHistoryRepository adoptionHistoryRepository;
    private final PetRepository petRepository;
    private final NotificationService notificationService;
    private final VeterinaryClinicService clinicService;
    
    @Transactional
    public AdoptionRequestDTO createRequest(AdoptionRequestDTO dto, Long requesterId) {
        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Flyer flyer = flyerRepository.findById(dto.getFlyerId())
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        if (flyer.getType() != Flyer.FlyerType.ADOPTION) {
            throw new RuntimeException("This flyer is not for adoption");
        }
        
        if (flyer.getStatus() != Flyer.FlyerStatus.ACTIVE) {
            throw new RuntimeException("This flyer is no longer active");
        }
        
        // Check if user already has a pending or accepted request for this flyer
        boolean hasPendingRequest = adoptionRequestRepository.existsByRequesterIdAndFlyerIdAndStatus(
                requesterId, dto.getFlyerId(), AdoptionRequest.AdoptionStatus.PENDING);
        boolean hasAcceptedRequest = adoptionRequestRepository.existsByRequesterIdAndFlyerIdAndStatus(
                requesterId, dto.getFlyerId(), AdoptionRequest.AdoptionStatus.ACCEPTED);
        
        if (hasPendingRequest) {
            throw new RuntimeException("You already have a pending adoption request for this pet");
        }
        if (hasAcceptedRequest) {
            throw new RuntimeException("You have already been approved to adopt this pet");
        }
        
        // Clinic is optional - can be null for user-created adoption flyers
        VeterinaryClinic clinic = flyer.getClinic();
        
        AdoptionRequest request = new AdoptionRequest();
        request.setRequester(requester);
        request.setFlyer(flyer);
        request.setClinic(clinic); // May be null
        request.setMessage(dto.getMessage());
        request.setStatus(AdoptionRequest.AdoptionStatus.PENDING);
        
        request = adoptionRequestRepository.save(request);
        
        // Send notification to clinic vet or flyer owner
        notificationService.createAdoptionRequestNotification(request);
        
        return mapEntityToDto(request);
    }
    
    @Transactional
    public AdoptionRequestDTO acceptRequest(Long requestId, Long userId) {
        AdoptionRequest request = adoptionRequestRepository.findByIdWithDetails(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        // Verify authorization: must be clinic veterinarian OR flyer owner
        boolean isAuthorized = false;
        if (request.getClinic() != null) {
            isAuthorized = request.getClinic().getVeterinarian().getId().equals(userId);
        } else if (request.getFlyer().getOwner() != null) {
            isAuthorized = request.getFlyer().getOwner().getId().equals(userId);
        }
        
        if (!isAuthorized) {
            throw new RuntimeException("Unauthorized");
        }
        
        if (request.getStatus() != AdoptionRequest.AdoptionStatus.PENDING) {
            throw new RuntimeException("Request already processed");
        }
        
        // Check available slots only if there's a clinic
        if (request.getClinic() != null && request.getClinic().getAvailableSlots() <= 0) {
            throw new RuntimeException("No available slots");
        }
        
        request.setStatus(AdoptionRequest.AdoptionStatus.ACCEPTED);
        request.setRespondedAt(LocalDateTime.now());
        request = adoptionRequestRepository.save(request);
        
        // Update flyer status
        Flyer flyer = request.getFlyer();
        
        // DEBUG: Log flyer image URLs
        System.out.println("DEBUG - Flyer ID: " + flyer.getId());
        System.out.println("DEBUG - Flyer imageUrls collection: " + (flyer.getImageUrls() != null ? flyer.getImageUrls().size() + " images" : "null"));
        if (flyer.getImageUrls() != null && !flyer.getImageUrls().isEmpty()) {
            for (int i = 0; i < flyer.getImageUrls().size(); i++) {
                System.out.println("DEBUG - Image " + i + ": " + flyer.getImageUrls().get(i));
            }
        }
        
        flyer.setStatus(Flyer.FlyerStatus.RESOLVED);
        flyerRepository.save(flyer);
        
        // Release slot if there's a clinic (pet is adopted and leaves)
        if (request.getClinic() != null) {
            clinicService.releaseSlot(request.getClinic().getId());
        }
        
        // Create adoption history record
        AdoptionHistory history = new AdoptionHistory();
        history.setAdopter(request.getRequester());
        history.setFlyer(flyer);
        history.setClinic(request.getClinic());
        history.setPetName(flyer.getTitle());
        history.setPetType(flyer.getPetType());
        history.setBreed(flyer.getBreed());
        adoptionHistoryRepository.save(history);
        
        // Create a pet for the adopter using flyer data
        Pet adoptedPet = new Pet();
        
        // Use petName if provided, otherwise fallback to breed or pet type
        String petName = flyer.getPetName();
        if (petName == null || petName.trim().isEmpty()) {
            if (flyer.getBreed() != null && !flyer.getBreed().trim().isEmpty()) {
                petName = flyer.getBreed();
            } else if (flyer.getPetType() != null) {
                petName = flyer.getPetType().toString();
            } else {
                petName = "Adopted Pet";
            }
        }
        
        adoptedPet.setName(petName);
        adoptedPet.setType(flyer.getPetType());
        adoptedPet.setBreed(flyer.getBreed());
        adoptedPet.setAge(flyer.getAge());
        adoptedPet.setGender(flyer.getGender());
        adoptedPet.setDescription(flyer.getDescription());
        adoptedPet.setOwner(request.getRequester());
        adoptedPet.setIsLost(false);
        
        // Use first image from flyer if available
        if (flyer.getImageUrls() != null && !flyer.getImageUrls().isEmpty()) {
            String imageUrl = flyer.getImageUrls().get(0);
            System.out.println("DEBUG - Setting pet imageUrl to: " + imageUrl);
            adoptedPet.setImageUrl(imageUrl);
        } else {
            System.out.println("DEBUG - No images found in flyer, pet will have no image");
        }
        
        petRepository.save(adoptedPet);
        System.out.println("DEBUG - Pet saved with imageUrl: " + adoptedPet.getImageUrl());
        
        // Send notification to requester
        notificationService.createAdoptionResponseNotification(request, true);
        
        return mapEntityToDto(request);
    }
    
    @Transactional
    public AdoptionRequestDTO rejectRequest(Long requestId, String reason, Long userId) {
        AdoptionRequest request = adoptionRequestRepository.findByIdWithDetails(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        // Verify authorization: must be clinic veterinarian OR flyer owner
        boolean isAuthorized = false;
        if (request.getClinic() != null) {
            isAuthorized = request.getClinic().getVeterinarian().getId().equals(userId);
        } else if (request.getFlyer().getOwner() != null) {
            isAuthorized = request.getFlyer().getOwner().getId().equals(userId);
        }
        
        if (!isAuthorized) {
            throw new RuntimeException("Unauthorized");
        }
        
        if (request.getStatus() != AdoptionRequest.AdoptionStatus.PENDING) {
            throw new RuntimeException("Request already processed");
        }
        
        request.setStatus(AdoptionRequest.AdoptionStatus.REJECTED);
        request.setRejectionReason(reason);
        request.setRespondedAt(LocalDateTime.now());
        request = adoptionRequestRepository.save(request);
        
        // Send notification to requester
        notificationService.createAdoptionResponseNotification(request, false);
        
        return mapEntityToDto(request);
    }
    
    public Page<AdoptionRequestDTO> getMyRequests(Long userId, Pageable pageable) {
        return adoptionRequestRepository.findByRequesterIdWithDetails(userId, pageable)
                .map(this::mapEntityToDto);
    }
    
    public Page<AdoptionRequestDTO> getClinicRequests(Long clinicId, Pageable pageable) {
        return adoptionRequestRepository.findByClinicId(clinicId, pageable)
                .map(this::mapEntityToDto);
    }
    
    public Page<AdoptionRequestDTO> getClinicPendingRequests(Long clinicId, Pageable pageable) {
        return adoptionRequestRepository.findByClinicIdAndStatus(
                clinicId, AdoptionRequest.AdoptionStatus.PENDING, pageable)
                .map(this::mapEntityToDto);
    }
    
    public Page<AdoptionRequestDTO> getReceivedRequests(Long userId, Pageable pageable) {
        return adoptionRequestRepository.findByFlyerOwnerIdWithDetails(userId, pageable)
                .map(this::mapEntityToDto);
    }
    
    public AdoptionRequestDTO getRequest(Long id) {
        AdoptionRequest request = adoptionRequestRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        return mapEntityToDto(request);
    }
    
    private AdoptionRequestDTO mapEntityToDto(AdoptionRequest request) {
        AdoptionRequestDTO dto = new AdoptionRequestDTO();
        dto.setId(request.getId());
        dto.setRequesterId(request.getRequester().getId());
        dto.setRequesterName(request.getRequester().getFirstName() + " " + 
                request.getRequester().getLastName());
        dto.setRequesterEmail(request.getRequester().getEmail());
        dto.setFlyerId(request.getFlyer().getId());
        dto.setFlyerTitle(request.getFlyer().getTitle());
        
        // Clinic is optional (null for user-created adoption flyers)
        if (request.getClinic() != null) {
            dto.setClinicId(request.getClinic().getId());
            dto.setClinicName(request.getClinic().getName());
        }
        
        dto.setMessage(request.getMessage());
        dto.setStatus(request.getStatus());
        dto.setRejectionReason(request.getRejectionReason());
        dto.setRespondedAt(request.getRespondedAt());
        dto.setCreatedAt(request.getCreatedAt());
        return dto;
    }
}
