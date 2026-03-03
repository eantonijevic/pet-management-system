package com.petmanagement.repository;

import com.petmanagement.model.AdoptionRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AdoptionRequestRepository extends JpaRepository<AdoptionRequest, Long> {
    
    @Query("SELECT ar FROM AdoptionRequest ar " +
           "LEFT JOIN FETCH ar.requester " +
           "LEFT JOIN FETCH ar.flyer f " +
           "LEFT JOIN FETCH f.imageUrls " +
           "LEFT JOIN FETCH ar.clinic " +
           "WHERE ar.id = :id")
    Optional<AdoptionRequest> findByIdWithDetails(@Param("id") Long id);
    
    @Query("SELECT DISTINCT ar FROM AdoptionRequest ar " +
           "LEFT JOIN FETCH ar.requester " +
           "LEFT JOIN FETCH ar.flyer f " +
           "LEFT JOIN FETCH f.imageUrls " +
           "LEFT JOIN FETCH ar.clinic " +
           "WHERE ar.requester.id = :requesterId")
    Page<AdoptionRequest> findByRequesterIdWithDetails(@Param("requesterId") Long requesterId, Pageable pageable);
    
    @Query("SELECT DISTINCT ar FROM AdoptionRequest ar " +
           "LEFT JOIN FETCH ar.requester " +
           "LEFT JOIN FETCH ar.flyer f " +
           "LEFT JOIN FETCH f.imageUrls " +
           "LEFT JOIN FETCH ar.clinic " +
           "WHERE f.owner.id = :ownerId")
    Page<AdoptionRequest> findByFlyerOwnerIdWithDetails(@Param("ownerId") Long ownerId, Pageable pageable);
    
    Page<AdoptionRequest> findByRequesterId(Long requesterId, Pageable pageable);
    Page<AdoptionRequest> findByClinicId(Long clinicId, Pageable pageable);
    Page<AdoptionRequest> findByClinicIdAndStatus(Long clinicId, AdoptionRequest.AdoptionStatus status, Pageable pageable);
    Page<AdoptionRequest> findByFlyerOwnerId(Long ownerId, Pageable pageable);
    
    // Simple list methods for cleanup operations
    List<AdoptionRequest> findByRequesterId(Long requesterId);
    List<AdoptionRequest> findByFlyerOwnerId(Long ownerId);
    
    // Check if user already has a pending request for this flyer
    boolean existsByRequesterIdAndFlyerIdAndStatus(Long requesterId, Long flyerId, AdoptionRequest.AdoptionStatus status);
}
