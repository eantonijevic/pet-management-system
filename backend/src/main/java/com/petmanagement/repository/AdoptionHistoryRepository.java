package com.petmanagement.repository;

import com.petmanagement.model.AdoptionHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AdoptionHistoryRepository extends JpaRepository<AdoptionHistory, Long> {
    Page<AdoptionHistory> findByAdopterIdOrderByAdoptedAtDesc(Long adopterId, Pageable pageable);
    Page<AdoptionHistory> findByClinicIdOrderByAdoptedAtDesc(Long clinicId, Pageable pageable);
    
    // Simple list methods for cleanup operations
    List<AdoptionHistory> findByAdopterId(Long adopterId);
    List<AdoptionHistory> findByClinicId(Long clinicId);
    List<AdoptionHistory> findByFlyerId(Long flyerId);
    
    @Query("SELECT ah FROM AdoptionHistory ah WHERE ah.clinic.id = :clinicId AND ah.adoptedAt BETWEEN :startDate AND :endDate")
    List<AdoptionHistory> findByClinicIdAndDateRange(@Param("clinicId") Long clinicId,
                                                      @Param("startDate") LocalDateTime startDate,
                                                      @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(ah) FROM AdoptionHistory ah WHERE ah.clinic.id = :clinicId")
    Long countByClinicId(@Param("clinicId") Long clinicId);
}
