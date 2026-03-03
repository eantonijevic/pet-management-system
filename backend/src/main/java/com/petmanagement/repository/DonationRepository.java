package com.petmanagement.repository;

import com.petmanagement.model.Donation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface DonationRepository extends JpaRepository<Donation, Long> {
    Page<Donation> findByClinicIdOrderByCreatedAtDesc(Long clinicId, Pageable pageable);
    Page<Donation> findByUserId(Long userId, Pageable pageable);
    Optional<Donation> findByTransactionId(String transactionId);
    
    // Simple list methods for cleanup operations
    List<Donation> findByClinicId(Long clinicId);
    List<Donation> findByUserId(Long userId);
    
    @Query("SELECT SUM(d.amount) FROM Donation d WHERE d.clinic.id = :clinicId AND d.status = 'COMPLETED'")
    BigDecimal getTotalDonationsByClinic(@Param("clinicId") Long clinicId);
    
    @Query("SELECT d FROM Donation d WHERE d.clinic.id = :clinicId AND d.createdAt BETWEEN :startDate AND :endDate")
    List<Donation> findByClinicIdAndDateRange(@Param("clinicId") Long clinicId,
                                               @Param("startDate") LocalDateTime startDate,
                                               @Param("endDate") LocalDateTime endDate);
}
