package com.petmanagement.controller;

import com.petmanagement.dto.AdoptionRequestDTO;
import com.petmanagement.model.User;
import com.petmanagement.service.AdoptionRequestService;
import com.petmanagement.service.AuthService;
import com.petmanagement.service.VeterinaryClinicService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/adoption-requests")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdoptionRequestController {
    
    private final AdoptionRequestService adoptionRequestService;
    private final AuthService authService;
    
    @PostMapping
    public ResponseEntity<AdoptionRequestDTO> createRequest(@Valid @RequestBody AdoptionRequestDTO dto) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(adoptionRequestService.createRequest(dto, currentUser.getId()));
    }
    
    @PatchMapping("/{id}/accept")
    public ResponseEntity<AdoptionRequestDTO> acceptRequest(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(adoptionRequestService.acceptRequest(id, currentUser.getId()));
    }
    
    @PatchMapping("/{id}/reject")
    public ResponseEntity<AdoptionRequestDTO> rejectRequest(@PathVariable Long id,
                                                            @RequestBody Map<String, String> body) {
        User currentUser = authService.getCurrentUser();
        String reason = body.getOrDefault("reason", "No reason provided");
        return ResponseEntity.ok(adoptionRequestService.rejectRequest(id, reason, currentUser.getId()));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<AdoptionRequestDTO> getRequest(@PathVariable Long id) {
        return ResponseEntity.ok(adoptionRequestService.getRequest(id));
    }
    
    @GetMapping("/my-requests")
    public ResponseEntity<Page<AdoptionRequestDTO>> getMyRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User currentUser = authService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(adoptionRequestService.getMyRequests(currentUser.getId(), pageable));
    }
    
    @GetMapping("/received")
    public ResponseEntity<Page<AdoptionRequestDTO>> getReceivedRequests(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User currentUser = authService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(adoptionRequestService.getReceivedRequests(currentUser.getId(), pageable));
    }
    
    @GetMapping("/clinic/{clinicId}")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<Page<AdoptionRequestDTO>> getClinicRequests(
            @PathVariable Long clinicId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(adoptionRequestService.getClinicRequests(clinicId, pageable));
    }
    
    @GetMapping("/clinic/{clinicId}/pending")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<Page<AdoptionRequestDTO>> getClinicPendingRequests(
            @PathVariable Long clinicId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(adoptionRequestService.getClinicPendingRequests(clinicId, pageable));
    }
}
