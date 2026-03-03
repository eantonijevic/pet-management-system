package com.petmanagement.repository;

import com.petmanagement.model.Pet;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PetRepository extends JpaRepository<Pet, Long> {
    Page<Pet> findByOwnerId(Long ownerId, Pageable pageable);
    List<Pet> findByOwnerIdAndIsLost(Long ownerId, Boolean isLost);
    
    // List version for cleanup operations
    List<Pet> findByOwnerId(Long ownerId);
}
