package com.petmanagement.controller;

import com.petmanagement.dto.PetDTO;
import com.petmanagement.model.User;
import com.petmanagement.service.AuthService;
import com.petmanagement.service.PetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PetController {
    
    private final PetService petService;
    private final AuthService authService;
    
    @PostMapping
    public ResponseEntity<PetDTO> createPet(@Valid @RequestBody PetDTO dto) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(petService.createPet(dto, currentUser.getId()));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<PetDTO> updatePet(@PathVariable Long id, 
                                           @Valid @RequestBody PetDTO dto) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(petService.updatePet(id, dto, currentUser.getId()));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePet(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        petService.deletePet(id, currentUser.getId());
        return ResponseEntity.ok(Map.of("message", "Pet deleted successfully"));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<PetDTO> getPet(@PathVariable Long id) {
        return ResponseEntity.ok(petService.getPet(id));
    }
    
    @GetMapping("/my-pets")
    public ResponseEntity<Page<PetDTO>> getUserPets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        User currentUser = authService.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(petService.getUserPets(currentUser.getId(), pageable));
    }
    
    @PatchMapping("/{id}/mark-lost")
    public ResponseEntity<PetDTO> markAsLost(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(petService.markAsLost(id, currentUser.getId()));
    }
    
    @PatchMapping("/{id}/mark-found")
    public ResponseEntity<PetDTO> markAsFound(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(petService.markAsFound(id, currentUser.getId()));
    }
}
