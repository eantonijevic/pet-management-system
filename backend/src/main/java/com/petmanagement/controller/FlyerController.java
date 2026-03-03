package com.petmanagement.controller;

import com.petmanagement.dto.FlyerDTO;
import com.petmanagement.model.Flyer;
import com.petmanagement.model.Pet;
import com.petmanagement.model.User;
import com.petmanagement.service.AuthService;
import com.petmanagement.service.FlyerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/flyers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FlyerController {
    
    private final FlyerService flyerService;
    private final AuthService authService;
    
    @PostMapping
    public ResponseEntity<FlyerDTO> createFlyer(@Valid @RequestBody FlyerDTO dto) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(flyerService.createFlyer(dto, currentUser.getId()));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<FlyerDTO> updateFlyer(@PathVariable Long id, 
                                                @Valid @RequestBody FlyerDTO dto) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(flyerService.updateFlyer(id, dto, currentUser.getId()));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFlyer(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        flyerService.deleteFlyer(id, currentUser.getId());
        return ResponseEntity.ok(Map.of("message", "Flyer deleted successfully"));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<FlyerDTO> getFlyer(@PathVariable Long id) {
        return ResponseEntity.ok(flyerService.getFlyer(id));
    }
    
    @GetMapping("/my-flyers")
    public ResponseEntity<Page<FlyerDTO>> getUserFlyers(
            @RequestParam(required = false) Flyer.FlyerStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User currentUser = authService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(flyerService.getUserFlyers(currentUser.getId(), status, pageable));
    }
    
    @GetMapping("/search")
    public ResponseEntity<Page<FlyerDTO>> searchFlyers(
            @RequestParam(required = false) Flyer.FlyerType type,
            @RequestParam(required = false) Pet.PetType petType,
            @RequestParam(required = false) String breed,
            @RequestParam(required = false) Flyer.FlyerStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Specification<Flyer> spec = Specification.where(null);
        
        if (type != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("type"), type));
        }
        if (petType != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("petType"), petType));
        }
        if (breed != null) {
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("breed")), "%" + breed.toLowerCase() + "%"));
        }
        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(flyerService.searchFlyers(spec, pageable));
    }
    
    @GetMapping("/nearby")
    public ResponseEntity<Page<FlyerDTO>> getNearbyFlyers(
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam(defaultValue = "50") Double radiusKm,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(flyerService.getNearbyFlyers(latitude, longitude, radiusKm, pageable));
    }
    
    @PostMapping("/{id}/contact")
    public ResponseEntity<?> contactOwner(@PathVariable Long id,
                                         @RequestBody Map<String, String> request) {
        User currentUser = authService.getCurrentUser();
        flyerService.contactFlyerOwner(id, 
                currentUser.getFirstName() + " " + currentUser.getLastName(),
                currentUser.getEmail(),
                request.get("message"));
        return ResponseEntity.ok(Map.of("message", "Contact notification sent"));
    }
}
