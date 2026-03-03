package com.petmanagement.controller;

import com.petmanagement.dto.DonationDTO;
import com.petmanagement.dto.DonationRequest;
import com.petmanagement.model.User;
import com.petmanagement.service.AuthService;
import com.petmanagement.service.DonationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/donations")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class DonationController {
    
    private final DonationService donationService;
    private final AuthService authService;
    
    @PostMapping
    public ResponseEntity<DonationDTO> createDonation(@Valid @RequestBody DonationRequest request) {
        User currentUser = authService.getCurrentUser();
        DonationDTO donation = donationService.createDonation(request, currentUser.getId());
        return ResponseEntity.ok(donation);
    }
    
    @PostMapping("/create-preference")
    public ResponseEntity<Map<String, String>> createPaymentPreference(@Valid @RequestBody DonationRequest request) {
        User currentUser = authService.getCurrentUser();
        String preferenceUrl = donationService.createMercadoPagoPreference(request, currentUser.getId());
        return ResponseEntity.ok(Map.of("preferenceUrl", preferenceUrl));
    }
    
    @PostMapping("/{transactionId}/complete")
    public ResponseEntity<DonationDTO> completeDonation(@PathVariable String transactionId) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(donationService.completeDonation(transactionId, currentUser.getId()));
    }
    
    @PostMapping("/{transactionId}/fail")
    public ResponseEntity<?> failDonation(@PathVariable String transactionId) {
        donationService.failDonation(transactionId);
        return ResponseEntity.ok(Map.of("message", "Donation marked as failed"));
    }
    
    @GetMapping("/clinic/{clinicId}")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<Page<DonationDTO>> getClinicDonations(
            @PathVariable Long clinicId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(donationService.getClinicDonations(clinicId, pageable));
    }
    
    @GetMapping("/my-donations")
    public ResponseEntity<Page<DonationDTO>> getMyDonations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        User currentUser = authService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(donationService.getUserDonations(currentUser.getId(), pageable));
    }
    
    @GetMapping("/clinic/{clinicId}/total")
    public ResponseEntity<Map<String, BigDecimal>> getTotalDonations(@PathVariable Long clinicId) {
        BigDecimal total = donationService.getTotalDonations(clinicId);
        return ResponseEntity.ok(Map.of("total", total));
    }
}
