package com.petmanagement.controller;

import com.petmanagement.service.StatisticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class StatisticsController {
    
    private final StatisticsService statisticsService;
    
    @GetMapping("/clinic/{clinicId}")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<Map<String, Object>> getClinicStatistics(@PathVariable Long clinicId) {
        return ResponseEntity.ok(statisticsService.getClinicStatistics(clinicId));
    }
    
    @GetMapping("/clinic/{clinicId}/pdf")
    @PreAuthorize("hasRole('VETERINARIAN')")
    public ResponseEntity<byte[]> downloadStatisticsPDF(
            @PathVariable Long clinicId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        byte[] pdfBytes = statisticsService.generateAdoptionStatisticsPDF(clinicId, startDate, endDate);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("attachment", 
                "adoption-statistics-" + clinicId + ".pdf");
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}
