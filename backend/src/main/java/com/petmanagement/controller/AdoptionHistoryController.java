package com.petmanagement.controller;

import com.petmanagement.dto.AdoptionHistoryDTO;
import com.petmanagement.model.User;
import com.petmanagement.service.AdoptionHistoryService;
import com.petmanagement.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/adoption-history")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdoptionHistoryController {
    
    private final AdoptionHistoryService adoptionHistoryService;
    private final AuthService authService;
    
    @GetMapping("/my-adoptions")
    public ResponseEntity<Page<AdoptionHistoryDTO>> getMyAdoptions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User currentUser = authService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("adoptedAt").descending());
        return ResponseEntity.ok(adoptionHistoryService.getMyAdoptions(currentUser.getId(), pageable));
    }
    
    @GetMapping("/clinic/{clinicId}")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<Page<AdoptionHistoryDTO>> getClinicAdoptions(
            @PathVariable Long clinicId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("adoptedAt").descending());
        return ResponseEntity.ok(adoptionHistoryService.getClinicAdoptions(clinicId, pageable));
    }
}

