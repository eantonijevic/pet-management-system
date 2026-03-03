package com.petmanagement.service;

import com.mercadopago.MercadoPagoConfig;
import com.mercadopago.client.merchantorder.MerchantOrderClient;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.preference.PreferenceClient;
import com.mercadopago.client.preference.PreferenceItemRequest;
import com.mercadopago.client.preference.PreferenceRequest;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.merchantorder.MerchantOrder;
import com.mercadopago.resources.payment.Payment;
import com.mercadopago.resources.preference.Preference;
import com.petmanagement.dto.DonationDTO;
import com.petmanagement.dto.DonationRequest;
import com.petmanagement.model.Donation;
import com.petmanagement.model.User;
import com.petmanagement.model.VeterinaryClinic;
import com.petmanagement.repository.DonationRepository;
import com.petmanagement.repository.UserRepository;
import com.petmanagement.repository.VeterinaryClinicRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class DonationService {
    
    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final VeterinaryClinicRepository clinicRepository;
    private final VeterinaryClinicService clinicService;
    
    @Value("${mercadopago.access-token:}")
    private String mercadoPagoAccessToken;
    
    @Value("${app.frontend-url}")
    private String frontendUrl;
    
    @Value("${app.webhook-url:}")
    private String webhookUrl;
    
    @PostConstruct
    public void init() {
        if (mercadoPagoAccessToken != null && !mercadoPagoAccessToken.isEmpty()) {
            log.info("✅ MercadoPago configured - Access token: {}...", 
                    mercadoPagoAccessToken.substring(0, Math.min(20, mercadoPagoAccessToken.length())));
        } else {
            log.warn("⚠️ MercadoPago NOT configured - Using mock payment mode");
        }
    }
    
    @Transactional
    public DonationDTO createDonation(DonationRequest request, Long userId) {
        User donor = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        VeterinaryClinic clinic = clinicRepository.findById(request.getClinicId())
                .orElseThrow(() -> new RuntimeException("Clinic not found"));
        
        // Create donation record
        Donation donation = new Donation();
        donation.setAmount(request.getAmount());
        donation.setUser(donor);
        donation.setClinic(clinic);
        donation.setMessage(request.getMessage());
        donation.setTransactionId(UUID.randomUUID().toString());
        donation.setStatus(Donation.DonationStatus.PENDING);
        
        donation = donationRepository.save(donation);
        
        return mapEntityToDto(donation);
    }
    
    public String createMercadoPagoPreference(DonationRequest request, Long userId) {
        try {
            if (mercadoPagoAccessToken == null || mercadoPagoAccessToken.isEmpty()) {
                log.warn("MercadoPago access token not configured. Using mock payment.");
                // Still create a pending donation for testing
                createDonation(request, userId);
                return "mock-payment-url";
            }
            
            // First, create the donation record
            User donor = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            VeterinaryClinic clinic = clinicRepository.findById(request.getClinicId())
                    .orElseThrow(() -> new RuntimeException("Clinic not found"));
            
            Donation donation = new Donation();
            donation.setAmount(request.getAmount());
            donation.setUser(donor);
            donation.setClinic(clinic);
            donation.setMessage(request.getMessage());
            donation.setTransactionId(UUID.randomUUID().toString());
            donation.setStatus(Donation.DonationStatus.PENDING);
            
            // Configure MercadoPago
            MercadoPagoConfig.setAccessToken(mercadoPagoAccessToken);
            
            PreferenceItemRequest itemRequest = PreferenceItemRequest.builder()
                    .title("Donation to " + clinic.getName())
                    .description(request.getMessage() != null ? request.getMessage() : "Donation")
                    .quantity(1)
                    .currencyId("ARS")
                    .unitPrice(request.getAmount())
                    .build();
            
            List<PreferenceItemRequest> items = new ArrayList<>();
            items.add(itemRequest);
            
            // Build preference request with metadata to track the donation
            PreferenceRequest.PreferenceRequestBuilder preferenceBuilder = PreferenceRequest.builder()
                    .items(items)
                    .backUrls(
                            com.mercadopago.client.preference.PreferenceBackUrlsRequest.builder()
                                    .success(frontendUrl + "/donations/success")
                                    .failure(frontendUrl + "/donations/failure")
                                    .pending(frontendUrl + "/donations/pending")
                                    .build()
                    )
                    .externalReference(donation.getTransactionId()); // Link to our donation
            
            // Add notification URL if configured
            if (webhookUrl != null && !webhookUrl.isEmpty()) {
                preferenceBuilder.notificationUrl(webhookUrl + "/api/webhooks/mercadopago");
                log.info("Using webhook URL: {}", webhookUrl + "/api/webhooks/mercadopago");
            }
            
            PreferenceRequest preferenceRequest = preferenceBuilder.build();
            
            PreferenceClient client = new PreferenceClient();
            Preference preference = client.create(preferenceRequest);
            
            // Save the preference ID to the donation
            donation.setMercadoPagoPreferenceId(preference.getId());
            donationRepository.save(donation);
            
            log.info("Created MercadoPago preference {} for donation {}", preference.getId(), donation.getId());
            
            return preference.getInitPoint();
            
        } catch (MPApiException e) {
            log.error("MercadoPago API Error creating preference", e);
            log.error("API Error details - Status: {}, Message: {}", 
                    e.getStatusCode(), e.getMessage());
            if (e.getApiResponse() != null) {
                log.error("API Response Content: {}", e.getApiResponse().getContent());
            }
            throw new RuntimeException("MercadoPago API Error (400 Bad Request). " +
                    "This likely means you're using PRODUCTION credentials instead of TEST credentials. " +
                    "Please get TEST credentials from MercadoPago dashboard.");
        } catch (MPException e) {
            log.error("MercadoPago SDK Error creating preference", e);
            throw new RuntimeException("Failed to create payment preference: " + e.getMessage());
        }
    }
    
    @Transactional
    public DonationDTO completeDonation(String transactionId, Long userId) {
        Donation donation = donationRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));
        
        // Allow completion by donation owner (for test/demo with manual button)
        if (!donation.getUser().getId().equals(userId)) {
            log.warn("User {} attempting to complete donation {} that belongs to user {}", 
                    userId, donation.getId(), donation.getUser().getId());
        }
        
        if (donation.getStatus() != Donation.DonationStatus.PENDING) {
            throw new RuntimeException("Donation already processed");
        }
        
        donation.setStatus(Donation.DonationStatus.COMPLETED);
        donation = donationRepository.save(donation);
        
        // Update clinic balance
        clinicService.addBalance(donation.getClinic().getId(), donation.getAmount());
        
        log.info("Donation completed: {} USD to clinic {}", donation.getAmount(), 
                donation.getClinic().getName());
        
        return mapEntityToDto(donation);
    }
    
    @Transactional
    public void failDonation(String transactionId) {
        Donation donation = donationRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Donation not found"));
        
        donation.setStatus(Donation.DonationStatus.FAILED);
        donationRepository.save(donation);
    }
    
    public Page<DonationDTO> getClinicDonations(Long clinicId, Pageable pageable) {
        return donationRepository.findByClinicIdOrderByCreatedAtDesc(clinicId, pageable)
                .map(this::mapEntityToDto);
    }
    
    public Page<DonationDTO> getUserDonations(Long userId, Pageable pageable) {
        return donationRepository.findByUserId(userId, pageable)
                .map(this::mapEntityToDto);
    }
    
    public BigDecimal getTotalDonations(Long clinicId) {
        BigDecimal total = donationRepository.getTotalDonationsByClinic(clinicId);
        return total != null ? total : BigDecimal.ZERO;
    }
    
    public List<DonationDTO> getDonationsByDateRange(Long clinicId, LocalDateTime startDate, 
                                                      LocalDateTime endDate) {
        return donationRepository.findByClinicIdAndDateRange(clinicId, startDate, endDate)
                .stream()
                .map(this::mapEntityToDto)
                .toList();
    }
    
    /**
     * Handle MercadoPago payment notification
     * This method is called by the webhook when MercadoPago notifies us about a payment
     */
    @Transactional
    public void handleMercadoPagoPayment(String paymentId) {
        try {
            if (mercadoPagoAccessToken == null || mercadoPagoAccessToken.isEmpty()) {
                log.warn("MercadoPago not configured, skipping payment handling");
                return;
            }
            
            MercadoPagoConfig.setAccessToken(mercadoPagoAccessToken);
            
            // Get payment details from MercadoPago
            PaymentClient paymentClient = new PaymentClient();
            Payment payment = paymentClient.get(Long.parseLong(paymentId));
            
            log.info("Processing MercadoPago payment: id={}, status={}, externalReference={}", 
                    payment.getId(), payment.getStatus(), payment.getExternalReference());
            
            // Find the donation using the external reference (our transaction ID)
            String externalReference = payment.getExternalReference();
            if (externalReference == null || externalReference.isEmpty()) {
                log.warn("Payment {} has no external reference, cannot match to donation", paymentId);
                return;
            }
            
            Donation donation = donationRepository.findByTransactionId(externalReference)
                    .orElseThrow(() -> new RuntimeException("Donation not found for transaction: " + externalReference));
            
            // Update donation with MercadoPago payment ID
            donation.setMercadoPagoPaymentId(payment.getId().toString());
            
            // Handle different payment statuses
            switch (payment.getStatus()) {
                case "approved":
                    if (donation.getStatus() == Donation.DonationStatus.PENDING) {
                        donation.setStatus(Donation.DonationStatus.COMPLETED);
                        donationRepository.save(donation);
                        
                        // Update clinic balance
                        clinicService.addBalance(donation.getClinic().getId(), donation.getAmount());
                        
                        log.info("Donation {} completed successfully via MercadoPago payment {}", 
                                donation.getId(), paymentId);
                    }
                    break;
                    
                case "rejected":
                case "cancelled":
                    donation.setStatus(Donation.DonationStatus.FAILED);
                    donationRepository.save(donation);
                    log.info("Donation {} failed: MercadoPago payment {} was {}", 
                            donation.getId(), paymentId, payment.getStatus());
                    break;
                    
                case "refunded":
                case "charged_back":
                    if (donation.getStatus() == Donation.DonationStatus.COMPLETED) {
                        donation.setStatus(Donation.DonationStatus.REFUNDED);
                        donationRepository.save(donation);
                        
                        // Deduct from clinic balance
                        clinicService.addBalance(donation.getClinic().getId(), donation.getAmount().negate());
                        
                        log.info("Donation {} refunded: MercadoPago payment {} was {}", 
                                donation.getId(), paymentId, payment.getStatus());
                    }
                    break;
                    
                case "pending":
                case "in_process":
                case "in_mediation":
                    // Keep as pending
                    log.info("Donation {} still pending: MercadoPago payment {} status is {}", 
                            donation.getId(), paymentId, payment.getStatus());
                    break;
                    
                default:
                    log.warn("Unknown MercadoPago payment status: {}", payment.getStatus());
            }
            
        } catch (MPException | MPApiException e) {
            log.error("Error getting MercadoPago payment details", e);
            throw new RuntimeException("Failed to process payment: " + e.getMessage());
        } catch (Exception e) {
            log.error("Error handling MercadoPago payment", e);
            throw new RuntimeException("Failed to handle payment: " + e.getMessage());
        }
    }
    
    @Transactional
    public void handleMercadoPagoMerchantOrder(String merchantOrderId) {
        try {
            if (mercadoPagoAccessToken == null || mercadoPagoAccessToken.isEmpty()) {
                log.warn("MercadoPago not configured, skipping merchant order handling");
                return;
            }
            
            MercadoPagoConfig.setAccessToken(mercadoPagoAccessToken);
            
            // Get merchant order details from MercadoPago
            MerchantOrderClient merchantOrderClient = new MerchantOrderClient();
            MerchantOrder merchantOrder = merchantOrderClient.get(Long.parseLong(merchantOrderId));
            
            log.info("Processing MercadoPago merchant order: id={}, status={}, externalReference={}", 
                    merchantOrder.getId(), merchantOrder.getStatus(), merchantOrder.getExternalReference());
            
            // Get the payments from the merchant order
            if (merchantOrder.getPayments() != null && !merchantOrder.getPayments().isEmpty()) {
                // Process the first payment (usually there's only one)
                var payment = merchantOrder.getPayments().get(0);
                String paymentId = payment.getId().toString();
                
                log.info("Found payment {} in merchant order {}", paymentId, merchantOrderId);
                
                // Delegate to the existing payment handler
                handleMercadoPagoPayment(paymentId);
            } else {
                log.warn("Merchant order {} has no payments", merchantOrderId);
            }
            
        } catch (MPException | MPApiException e) {
            log.error("Error getting MercadoPago merchant order details", e);
            throw new RuntimeException("Failed to process merchant order: " + e.getMessage());
        } catch (Exception e) {
            log.error("Error handling MercadoPago merchant order", e);
            throw new RuntimeException("Failed to handle merchant order: " + e.getMessage());
        }
    }
    
    private DonationDTO mapEntityToDto(Donation donation) {
        DonationDTO dto = new DonationDTO();
        dto.setId(donation.getId());
        dto.setAmount(donation.getAmount());
        dto.setDonorId(donation.getUser().getId());
        dto.setDonorName(donation.getUser().getFirstName() + " " + donation.getUser().getLastName());
        dto.setDonorEmail(donation.getUser().getEmail());
        dto.setClinicId(donation.getClinic().getId());
        dto.setClinicName(donation.getClinic().getName());
        dto.setMessage(donation.getMessage());
        dto.setTransactionId(donation.getTransactionId());
        dto.setStatus(donation.getStatus());
        dto.setCreatedAt(donation.getCreatedAt());
        return dto;
    }
}
