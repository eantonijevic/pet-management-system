package com.petmanagement.service;

import com.petmanagement.dto.FlyerDTO;
import com.petmanagement.dto.PetDTO;
import com.petmanagement.model.Flyer;
import com.petmanagement.model.Pet;
import com.petmanagement.model.User;
import com.petmanagement.repository.PetRepository;
import com.petmanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

@Service
@RequiredArgsConstructor
@Slf4j
public class PetService {
    
    private final PetRepository petRepository;
    private final UserRepository userRepository;
    private final FlyerService flyerService;
    
    @Transactional
    public PetDTO createPet(PetDTO dto, Long userId) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        Pet pet = new Pet();
        mapDtoToEntity(dto, pet);
        pet.setOwner(owner);
        pet.setIsLost(false);
        
        pet = petRepository.save(pet);
        return mapEntityToDto(pet);
    }
    
    @Transactional
    public PetDTO updatePet(Long id, PetDTO dto, Long userId) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found"));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to update this pet");
        }
        
        mapDtoToEntity(dto, pet);
        pet = petRepository.save(pet);
        return mapEntityToDto(pet);
    }
    
    @Transactional
    public void deletePet(Long id, Long userId) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found"));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized to delete this pet");
        }
        
        petRepository.delete(pet);
    }
    
    public PetDTO getPet(Long id) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found"));
        return mapEntityToDto(pet);
    }
    
    public Page<PetDTO> getUserPets(Long userId, Pageable pageable) {
        return petRepository.findByOwnerId(userId, pageable)
                .map(this::mapEntityToDto);
    }
    
    @Transactional
    public PetDTO markAsLost(Long id, Long userId) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found"));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        
        pet.setIsLost(true);
        pet = petRepository.save(pet);
        
        // Automatically create a "LOST" flyer
        try {
            FlyerDTO flyerDTO = new FlyerDTO();
            flyerDTO.setTitle("LOST: " + pet.getName());
            flyerDTO.setDescription("Please help us find " + pet.getName() + ". " + 
                    (pet.getDescription() != null ? pet.getDescription() : ""));
            flyerDTO.setType(Flyer.FlyerType.LOST);
            flyerDTO.setPetType(pet.getType());
            flyerDTO.setBreed(pet.getBreed());
            flyerDTO.setAge(pet.getAge());
            flyerDTO.setGender(pet.getGender());
            flyerDTO.setPetId(pet.getId());
            flyerDTO.setContactEmail(pet.getOwner().getEmail());
            flyerDTO.setContactPhone(pet.getOwner().getPhoneNumber());
            
            // Set location from user if available, otherwise use default
            User owner = pet.getOwner();
            if (owner.getLatitude() != null && owner.getLongitude() != null) {
                flyerDTO.setLatitude(owner.getLatitude());
                flyerDTO.setLongitude(owner.getLongitude());
                flyerDTO.setLocation(owner.getAddress() != null ? owner.getAddress() : "Location not specified");
            } else {
                flyerDTO.setLocation(owner.getAddress() != null ? owner.getAddress() : "Location not specified");
            }
            if (pet.getImageUrl() != null && !pet.getImageUrl().isEmpty()) {
                flyerDTO.setImageUrls(Collections.singletonList(pet.getImageUrl()));
            }
            flyerDTO.setStatus(Flyer.FlyerStatus.ACTIVE);
            
            flyerService.createFlyer(flyerDTO, userId);
            log.info("Automatically created LOST flyer for pet {}", pet.getId());
        } catch (Exception e) {
            log.error("Failed to auto-create flyer for lost pet {}", pet.getId(), e);
            // Don't fail the whole operation if flyer creation fails
        }
        
        return mapEntityToDto(pet);
    }
    
    @Transactional
    public PetDTO markAsFound(Long id, Long userId) {
        Pet pet = petRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pet not found"));
        
        if (!pet.getOwner().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized");
        }
        
        pet.setIsLost(false);
        pet = petRepository.save(pet);
        
        // Mark associated flyer as resolved
        try {
            flyerService.resolveFlyerByPetId(pet.getId(), userId);
            log.info("Automatically resolved flyer for found pet {}", pet.getId());
        } catch (Exception e) {
            log.error("Failed to auto-resolve flyer for found pet {}", pet.getId(), e);
            // Don't fail the whole operation if flyer resolution fails
        }
        
        return mapEntityToDto(pet);
    }
    
    private PetDTO mapEntityToDto(Pet pet) {
        PetDTO dto = new PetDTO();
        dto.setId(pet.getId());
        dto.setName(pet.getName());
        dto.setType(pet.getType());
        dto.setBreed(pet.getBreed());
        dto.setAge(pet.getAge());
        dto.setGender(pet.getGender());
        dto.setDescription(pet.getDescription());
        dto.setColor(pet.getColor());
        dto.setWeight(pet.getWeight());
        dto.setMicrochipNumber(pet.getMicrochipNumber());
        dto.setMedicalHistory(pet.getMedicalHistory());
        dto.setImageUrl(pet.getImageUrl());
        dto.setOwnerId(pet.getOwner().getId());
        dto.setIsLost(pet.getIsLost());
        return dto;
    }
    
    private void mapDtoToEntity(PetDTO dto, Pet pet) {
        pet.setName(dto.getName());
        pet.setType(dto.getType());
        pet.setBreed(dto.getBreed());
        pet.setAge(dto.getAge());
        pet.setGender(dto.getGender());
        pet.setDescription(dto.getDescription());
        pet.setColor(dto.getColor());
        pet.setWeight(dto.getWeight());
        pet.setMicrochipNumber(dto.getMicrochipNumber());
        pet.setMedicalHistory(dto.getMedicalHistory());
        pet.setImageUrl(dto.getImageUrl());
    }
}
