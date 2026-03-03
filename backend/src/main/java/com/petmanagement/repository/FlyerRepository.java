package com.petmanagement.repository;

import com.petmanagement.model.Flyer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FlyerRepository extends JpaRepository<Flyer, Long>, JpaSpecificationExecutor<Flyer> {
    Page<Flyer> findByOwnerId(Long ownerId, Pageable pageable);
    Page<Flyer> findByOwnerIdAndStatus(Long ownerId, Flyer.FlyerStatus status, Pageable pageable);
    Page<Flyer> findByType(Flyer.FlyerType type, Pageable pageable);
    Page<Flyer> findByStatus(Flyer.FlyerStatus status, Pageable pageable);
    Page<Flyer> findByTypeAndStatus(Flyer.FlyerType type, Flyer.FlyerStatus status, Pageable pageable);
    
    @Query("SELECT f FROM Flyer f WHERE f.status = :status " +
           "AND (6371 * acos(cos(radians(:latitude)) * cos(radians(f.latitude)) * " +
           "cos(radians(f.longitude) - radians(:longitude)) + sin(radians(:latitude)) * " +
           "sin(radians(f.latitude)))) <= :radiusKm")
    Page<Flyer> findNearbyFlyers(@Param("latitude") Double latitude, 
                                  @Param("longitude") Double longitude,
                                  @Param("radiusKm") Double radiusKm,
                                  @Param("status") Flyer.FlyerStatus status,
                                  Pageable pageable);
    
    List<Flyer> findByPetIdAndStatus(Long petId, Flyer.FlyerStatus status);
    
    // For cleanup operations - find flyers associated with a clinic
    List<Flyer> findByClinicId(Long clinicId);
    
    // List version for cleanup operations
    List<Flyer> findByOwnerId(Long ownerId);
}
