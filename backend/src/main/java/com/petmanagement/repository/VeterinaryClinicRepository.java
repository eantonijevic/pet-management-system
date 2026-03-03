package com.petmanagement.repository;

import com.petmanagement.model.VeterinaryClinic;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VeterinaryClinicRepository extends JpaRepository<VeterinaryClinic, Long> {
    Optional<VeterinaryClinic> findByVeterinarianId(Long veterinarianId);
    
    List<VeterinaryClinic> findAllByVeterinarianId(Long veterinarianId);
    
    @Query("SELECT v FROM VeterinaryClinic v WHERE v.availableSlots > 0 " +
           "AND (6371 * acos(cos(radians(:latitude)) * cos(radians(v.latitude)) * " +
           "cos(radians(v.longitude) - radians(:longitude)) + sin(radians(:latitude)) * " +
           "sin(radians(v.latitude)))) <= :radiusKm")
    List<VeterinaryClinic> findClinicsWithAvailableSlots(@Param("latitude") Double latitude,
                                                          @Param("longitude") Double longitude,
                                                          @Param("radiusKm") Double radiusKm);
    
    @Query("SELECT v FROM VeterinaryClinic v WHERE " +
           "(6371 * acos(cos(radians(:latitude)) * cos(radians(v.latitude)) * " +
           "cos(radians(v.longitude) - radians(:longitude)) + sin(radians(:latitude)) * " +
           "sin(radians(v.latitude)))) <= :radiusKm " +
           "ORDER BY (6371 * acos(cos(radians(:latitude)) * cos(radians(v.latitude)) * " +
           "cos(radians(v.longitude) - radians(:longitude)) + sin(radians(:latitude)) * " +
           "sin(radians(v.latitude))))")
    List<VeterinaryClinic> findNearby(@Param("latitude") Double latitude,
                                      @Param("longitude") Double longitude,
                                      @Param("radiusKm") Double radiusKm);
}
