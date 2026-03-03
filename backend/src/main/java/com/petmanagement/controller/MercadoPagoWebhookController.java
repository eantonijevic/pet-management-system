package com.petmanagement.controller;

import com.petmanagement.service.DonationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/webhooks/mercadopago")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Slf4j
public class MercadoPagoWebhookController {
    
    private final DonationService donationService;
    
    /**
     * Webhook endpoint for MercadoPago payment notifications
     */
    @PostMapping
    public ResponseEntity<?> handleWebhook(@RequestBody Map<String, Object> payload,
                                          @RequestParam(required = false) String type) {
        try {
            log.info("Received MercadoPago webhook notification: type={}, payload={}", type, payload);
            
            String topic = payload.get("topic") != null ? payload.get("topic").toString() : type;
            
            // Handle payment notifications
            if ("payment".equals(topic) || "payment".equals(type)) {
                Object dataObj = payload.get("data");
                if (dataObj instanceof Map) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> data = (Map<String, Object>) dataObj;
                    String paymentId = data.get("id") != null ? data.get("id").toString() : null;
                    
                    if (paymentId != null) {
                        donationService.handleMercadoPagoPayment(paymentId);
                        return ResponseEntity.ok(Map.of("message", "Payment webhook processed successfully"));
                    }
                }
            }
            
            // Handle merchant_order notifications
            if ("merchant_order".equals(topic)) {
                String resource = payload.get("resource") != null ? payload.get("resource").toString() : null;
                if (resource != null) {
                    // Extract merchant order ID from resource URL
                    String merchantOrderId = resource.substring(resource.lastIndexOf("/") + 1);
                    log.info("Processing merchant_order: {}", merchantOrderId);
                    
                    donationService.handleMercadoPagoMerchantOrder(merchantOrderId);
                    return ResponseEntity.ok(Map.of("message", "Merchant order webhook processed successfully"));
                }
            }
            
            // For other notification types or invalid data, just acknowledge
            log.info("Unhandled webhook topic: {}", topic);
            return ResponseEntity.ok(Map.of("message", "Webhook received"));
            
        } catch (Exception e) {
            log.error("Error processing MercadoPago webhook", e);
            // Return 200 even on error to prevent MercadoPago from retrying
            return ResponseEntity.ok(Map.of("message", "Error processing webhook", "error", e.getMessage()));
        }
    }
    
    /**
     * Test endpoint to simulate webhook calls (for development)
     */
    @PostMapping("/test")
    public ResponseEntity<?> testWebhook(@RequestParam String paymentId,
                                        @RequestParam String status) {
        try {
            log.info("Test webhook called: paymentId={}, status={}", paymentId, status);
            donationService.handleMercadoPagoPayment(paymentId);
            return ResponseEntity.ok(Map.of("message", "Test webhook processed"));
        } catch (Exception e) {
            log.error("Error processing test webhook", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
