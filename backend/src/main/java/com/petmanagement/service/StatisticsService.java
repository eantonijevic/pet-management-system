package com.petmanagement.service;

import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import com.petmanagement.dto.DonationDTO;
import com.petmanagement.model.AdoptionHistory;
import com.petmanagement.model.VeterinaryClinic;
import com.petmanagement.repository.AdoptionHistoryRepository;
import com.petmanagement.repository.VeterinaryClinicRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class StatisticsService {
    
    private final AdoptionHistoryRepository adoptionHistoryRepository;
    private final VeterinaryClinicRepository clinicRepository;
    private final DonationService donationService;
    
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
    
    public byte[] generateAdoptionStatisticsPDF(Long clinicId, LocalDateTime startDate, LocalDateTime endDate) {
        try {
            VeterinaryClinic clinic = clinicRepository.findById(clinicId)
                    .orElseThrow(() -> new RuntimeException("Clinic not found"));
            
            List<AdoptionHistory> adoptions = adoptionHistoryRepository
                    .findByClinicIdAndDateRange(clinicId, startDate, endDate);
            
            List<DonationDTO> donations = donationService.getDonationsByDateRange(clinicId, startDate, endDate);
            
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);
            
            // Title
            Paragraph title = new Paragraph("Adoption & Donation Statistics Report")
                    .setFontSize(20)
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(title);
            
            // Clinic Info
            document.add(new Paragraph("Clinic: " + clinic.getName()).setFontSize(14).setBold());
            document.add(new Paragraph("Address: " + clinic.getAddress()).setFontSize(10));
            document.add(new Paragraph("Report Period: " + startDate.format(DATE_FORMATTER) + 
                    " to " + endDate.format(DATE_FORMATTER)).setFontSize(10));
            document.add(new Paragraph("\n"));
            
            // Summary Statistics
            document.add(new Paragraph("Summary").setFontSize(16).setBold());
            document.add(new Paragraph("Total Adoptions: " + adoptions.size()));
            document.add(new Paragraph("Total Donations: " + donations.size()));
            document.add(new Paragraph("Total Donation Amount: $" + 
                    donations.stream()
                            .map(DonationDTO::getAmount)
                            .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add)));
            document.add(new Paragraph("Current Balance: $" + clinic.getBalance()));
            document.add(new Paragraph("\n"));
            
            // Adoptions by Pet Type
            Map<String, Long> adoptionsByType = adoptions.stream()
                    .collect(Collectors.groupingBy(
                            a -> a.getPetType() != null ? a.getPetType().name() : "UNKNOWN",
                            Collectors.counting()
                    ));
            
            document.add(new Paragraph("Adoptions by Pet Type").setFontSize(14).setBold());
            Table typeTable = new Table(UnitValue.createPercentArray(new float[]{3, 1}));
            typeTable.setWidth(UnitValue.createPercentValue(50));
            typeTable.addHeaderCell(createHeaderCell("Pet Type"));
            typeTable.addHeaderCell(createHeaderCell("Count"));
            adoptionsByType.forEach((type, count) -> {
                typeTable.addCell(type);
                typeTable.addCell(count.toString());
            });
            document.add(typeTable);
            document.add(new Paragraph("\n"));
            
            // Adoption Details
            if (!adoptions.isEmpty()) {
                document.add(new Paragraph("Adoption Details").setFontSize(14).setBold());
                Table adoptionTable = new Table(UnitValue.createPercentArray(new float[]{2, 2, 2, 3}));
                adoptionTable.setWidth(UnitValue.createPercentValue(100));
                adoptionTable.addHeaderCell(createHeaderCell("Date"));
                adoptionTable.addHeaderCell(createHeaderCell("Pet Name"));
                adoptionTable.addHeaderCell(createHeaderCell("Type"));
                adoptionTable.addHeaderCell(createHeaderCell("Adopter"));
                
                for (AdoptionHistory adoption : adoptions) {
                    adoptionTable.addCell(adoption.getAdoptedAt().format(DATE_FORMATTER));
                    adoptionTable.addCell(adoption.getPetName() != null ? adoption.getPetName() : "N/A");
                    adoptionTable.addCell(adoption.getPetType() != null ? adoption.getPetType().name() : "N/A");
                    adoptionTable.addCell(adoption.getAdopter().getFirstName() + " " + 
                            adoption.getAdopter().getLastName());
                }
                document.add(adoptionTable);
                document.add(new Paragraph("\n"));
            }
            
            // Donation Details
            if (!donations.isEmpty()) {
                document.add(new Paragraph("Donation Details").setFontSize(14).setBold());
                Table donationTable = new Table(UnitValue.createPercentArray(new float[]{2, 3, 2, 4}));
                donationTable.setWidth(UnitValue.createPercentValue(100));
                donationTable.addHeaderCell(createHeaderCell("Date"));
                donationTable.addHeaderCell(createHeaderCell("Donor"));
                donationTable.addHeaderCell(createHeaderCell("Amount"));
                donationTable.addHeaderCell(createHeaderCell("Message"));
                
                for (DonationDTO donation : donations) {
                    donationTable.addCell(donation.getCreatedAt().format(DATE_FORMATTER));
                    donationTable.addCell(donation.getDonorName());
                    donationTable.addCell("$" + donation.getAmount());
                    donationTable.addCell(donation.getMessage() != null ? donation.getMessage() : "");
                }
                document.add(donationTable);
            }
            
            // Footer
            document.add(new Paragraph("\n\n"));
            document.add(new Paragraph("Generated on: " + LocalDateTime.now().format(DATE_FORMATTER))
                    .setFontSize(8)
                    .setTextAlignment(TextAlignment.CENTER));
            
            document.close();
            
            log.info("PDF report generated for clinic {} with {} adoptions and {} donations",
                    clinic.getName(), adoptions.size(), donations.size());
            
            return baos.toByteArray();
            
        } catch (Exception e) {
            log.error("Error generating PDF report", e);
            throw new RuntimeException("Failed to generate PDF report: " + e.getMessage());
        }
    }
    
    private Cell createHeaderCell(String text) {
        return new Cell()
                .add(new Paragraph(text).setBold())
                .setBackgroundColor(ColorConstants.LIGHT_GRAY)
                .setTextAlignment(TextAlignment.CENTER);
    }
    
    public Map<String, Object> getClinicStatistics(Long clinicId) {
        VeterinaryClinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        Long totalAdoptions = adoptionHistoryRepository.countByClinicId(clinicId);
        
        List<AdoptionHistory> recentAdoptions = adoptionHistoryRepository
                .findByClinicIdAndDateRange(clinicId, 
                        LocalDateTime.now().minusMonths(1), 
                        LocalDateTime.now());
        
        Map<String, Long> adoptionsByType = adoptionHistoryRepository
                .findByClinicIdOrderByAdoptedAtDesc(clinicId, org.springframework.data.domain.Pageable.unpaged())
                .stream()
                .collect(Collectors.groupingBy(
                        a -> a.getPetType() != null ? a.getPetType().name() : "UNKNOWN",
                        Collectors.counting()
                ));
        
        return Map.of(
                "clinicName", clinic.getName(),
                "totalAdoptions", totalAdoptions,
                "adoptionsThisMonth", recentAdoptions.size(),
                "adoptionsByType", adoptionsByType,
                "totalDonations", donationService.getTotalDonations(clinicId),
                "currentBalance", clinic.getBalance(),
                "availableSlots", clinic.getAvailableSlots(),
                "totalSlots", clinic.getTotalSlots()
        );
    }
}
