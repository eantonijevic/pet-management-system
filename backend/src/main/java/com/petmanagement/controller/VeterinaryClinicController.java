package com.petmanagement.controller;

import com.petmanagement.dto.AdoptionStatDTO;
import com.petmanagement.dto.VeterinaryClinicDTO;
import com.petmanagement.model.User;
import com.petmanagement.service.AuthService;
import com.petmanagement.service.VeterinaryClinicService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clinics")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class VeterinaryClinicController {
    
    private final VeterinaryClinicService clinicService;
    private final AuthService authService;
    
    @PostMapping
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<VeterinaryClinicDTO> createClinic(@Valid @RequestBody VeterinaryClinicDTO dto) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(clinicService.createClinic(dto, currentUser.getId()));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<VeterinaryClinicDTO> updateClinic(@PathVariable Long id,
                                                           @Valid @RequestBody VeterinaryClinicDTO dto) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(clinicService.updateClinic(id, dto, currentUser.getId()));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<VeterinaryClinicDTO> getClinic(@PathVariable Long id) {
        return ResponseEntity.ok(clinicService.getClinic(id));
    }
    
    @GetMapping("/my-clinic")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<VeterinaryClinicDTO> getMyClinic() {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(clinicService.getClinicByVeterinarian(currentUser.getId()));
    }
    
    @GetMapping("/my-clinics")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<List<VeterinaryClinicDTO>> getMyClinics() {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(clinicService.getAllClinicsByVeterinarian(currentUser.getId()));
    }
    
    @GetMapping
    public ResponseEntity<Page<VeterinaryClinicDTO>> getAllClinics(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(clinicService.getAllClinics(pageable));
    }
    
    @GetMapping("/nearby")
    public ResponseEntity<List<VeterinaryClinicDTO>> getNearbyWithSlots(
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam(defaultValue = "50") Double radiusKm) {
        return ResponseEntity.ok(clinicService.findNearbyWithSlots(latitude, longitude, radiusKm));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<Void> deleteClinic(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        clinicService.deleteClinic(id, currentUser.getId());
        return ResponseEntity.noContent().build();
    }
    
    @PatchMapping("/{id}/availability")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<VeterinaryClinicDTO> updateAvailability(
            @PathVariable Long id,
            @RequestParam int change) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(clinicService.updateAvailability(id, change, currentUser.getId()));
    }
    
    @GetMapping("/{id}/adoption-statistics")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<List<AdoptionStatDTO>> getAdoptionStatistics(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(clinicService.getAdoptionStatistics(id, currentUser.getId()));
    }
}
