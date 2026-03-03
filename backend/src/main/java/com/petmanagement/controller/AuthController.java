package com.petmanagement.controller;

import com.petmanagement.dto.*;
import com.petmanagement.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuthController {
    
    private final AuthService authService;
    
    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }
    
    @PostMapping("/signup")
    public ResponseEntity<JwtResponse> signup(@Valid @RequestBody SignupRequest request) {
        return ResponseEntity.ok(authService.signup(request));
    }
    
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        return ResponseEntity.ok(authService.getCurrentUser());
    }
    
    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(authService.updateProfile(request));
    }
    
    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }
    
    @PostMapping("/oauth2/complete-registration")
    public ResponseEntity<?> completeOAuth2Registration(@RequestBody Map<String, String> request) {
        String role = request.get("role");
        if (role == null || (!role.equals("USER") && !role.equals("VETERINARIAN"))) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid role"));
        }
        authService.updateUserRole(role);
        return ResponseEntity.ok(Map.of("message", "Role updated successfully"));
    }
    
    @DeleteMapping("/account")
    public ResponseEntity<?> deleteAccount() {
        authService.deleteAccount();
        return ResponseEntity.ok(Map.of("message", "Account deleted successfully"));
    }
}
