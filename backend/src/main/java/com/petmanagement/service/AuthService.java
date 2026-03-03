package com.petmanagement.service;

import com.petmanagement.dto.*;
import com.petmanagement.model.User;
import com.petmanagement.repository.*;
import com.petmanagement.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final AdoptionHistoryRepository adoptionHistoryRepository;
    private final AdoptionRequestRepository adoptionRequestRepository;
    private final VeterinaryClinicRepository clinicRepository;
    private final NotificationRepository notificationRepository;
    private final DonationRepository donationRepository;
    private final FlyerRepository flyerRepository;
    private final PetRepository petRepository;
    private final CommentRepository commentRepository;
    
    @Transactional
    public JwtResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);
        
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        return new JwtResponse(jwt, user.getId(), user.getEmail(), 
                user.getFirstName(), user.getLastName(), user.getRole().name());
    }
    
    @Transactional
    public JwtResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());
        user.setLatitude(request.getLatitude());
        user.setLongitude(request.getLongitude());
        user.setRole(request.getRole());
        user.setProvider(User.AuthProvider.LOCAL);
        user.setEnabled(true);
        
        userRepository.save(user);
        
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        
        String jwt = tokenProvider.generateToken(authentication);
        
        return new JwtResponse(jwt, user.getId(), user.getEmail(),
                user.getFirstName(), user.getLastName(), user.getRole().name());
    }
    
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    @Transactional
    public User updateProfile(UpdateProfileRequest request) {
        User user = getCurrentUser();
        
        // Check if email is being changed and if it already exists
        if (!user.getEmail().equals(request.getEmail())) {
            if (userRepository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Email already exists");
            }
            user.setEmail(request.getEmail());
        }
        
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setAddress(request.getAddress());
        user.setLatitude(request.getLatitude());
        user.setLongitude(request.getLongitude());
        
        if (request.getProfileImageUrl() != null && !request.getProfileImageUrl().isEmpty()) {
            user.setProfileImageUrl(request.getProfileImageUrl());
        }
        
        return userRepository.save(user);
    }
    
    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        User user = getCurrentUser();
        
        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }
        
        // Validate new password is different
        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new RuntimeException("New password must be different from current password");
        }
        
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }
    
    @Transactional
    public void updateUserRole(String role) {
        User user = getCurrentUser();
        
        // Only allow updating role for OAuth users who just registered
        if (user.getProvider() != User.AuthProvider.GOOGLE) {
            throw new RuntimeException("Role update only allowed for OAuth users");
        }
        
        User.UserRole newRole = User.UserRole.valueOf(role);
        user.setRole(newRole);
        userRepository.save(user);
    }
    
    @Transactional
    public void deleteAccount() {
        User user = getCurrentUser();
        
        // 1. Delete adoption history records where this user is the adopter
        adoptionHistoryRepository.findByAdopterId(user.getId())
                .forEach(adoptionHistoryRepository::delete);
        
        // 2. Collect all adoption request IDs that need to be deleted
        List<Long> requestIdsToDelete = new java.util.ArrayList<>();
        adoptionRequestRepository.findByRequesterId(user.getId())
                .forEach(req -> requestIdsToDelete.add(req.getId()));
        adoptionRequestRepository.findByFlyerOwnerId(user.getId())
                .forEach(req -> requestIdsToDelete.add(req.getId()));
        
        // 3. Delete notifications that reference those adoption requests
        requestIdsToDelete.forEach(requestId -> {
            notificationRepository.findByAdoptionRequestId(requestId)
                    .forEach(notificationRepository::delete);
        });
        
        // 4. Now safe to delete adoption requests where this user is the requester
        adoptionRequestRepository.findByRequesterId(user.getId())
                .forEach(adoptionRequestRepository::delete);
        
        // 5. Delete adoption requests received by this user's flyers
        adoptionRequestRepository.findByFlyerOwnerId(user.getId())
                .forEach(adoptionRequestRepository::delete);
        
        // 6. If user is a veterinarian, delete their clinics and related records
        if (user.getRole() == User.UserRole.VETERINARIAN) {
            clinicRepository.findAllByVeterinarianId(user.getId()).forEach(clinic -> {
                // Delete adoption history records for this clinic
                adoptionHistoryRepository.findByClinicId(clinic.getId())
                        .forEach(adoptionHistoryRepository::delete);
                // Delete donations for this clinic
                donationRepository.findByClinicId(clinic.getId())
                        .forEach(donationRepository::delete);
                // Remove clinic reference from flyers (set to null)
                flyerRepository.findByClinicId(clinic.getId()).forEach(flyer -> {
                    flyer.setClinic(null);
                    flyerRepository.save(flyer);
                });
            });
            // Then delete the clinics
            clinicRepository.findAllByVeterinarianId(user.getId())
                    .forEach(clinicRepository::delete);
        }
        
        // 7. Delete all donations made by this user (to any clinic)
        donationRepository.findByUserId(user.getId())
                .forEach(donationRepository::delete);
        
        // 8. Delete flyers owned by this user (must be before pets since flyers reference pets)
        flyerRepository.findByOwnerId(user.getId()).forEach(flyer -> {
            // Delete comments on this flyer
            commentRepository.findByFlyerId(flyer.getId())
                    .forEach(commentRepository::delete);
            // Delete adoption history records that reference this flyer
            adoptionHistoryRepository.findByFlyerId(flyer.getId())
                    .forEach(adoptionHistoryRepository::delete);
            // Now safe to delete the flyer
            flyerRepository.delete(flyer);
        });
        
        // 9. Delete all pets owned by this user (after flyers are deleted)
        petRepository.findByOwnerId(user.getId())
                .forEach(petRepository::delete);
        
        // 10. Finally, delete the user account
        // This will cascade delete remaining: comments, and notifications
        // due to cascade = CascadeType.ALL in the User entity
        userRepository.delete(user);
    }
}
