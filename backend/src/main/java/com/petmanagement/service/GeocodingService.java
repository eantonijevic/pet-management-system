package com.petmanagement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * Service for geocoding addresses to coordinates using OpenStreetMap Nominatim API
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GeocodingService {
    
    private static final String NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    /**
     * Geocode an address to coordinates
     * Returns null if geocoding fails
     */
    public GeocodingResult geocode(String address) {
        if (address == null || address.trim().isEmpty()) {
            return null;
        }
        
        // Try progressively simpler search terms if the exact address doesn't work
        List<String> searchTerms = generateSearchFallbacks(address);
        
        for (String term : searchTerms) {
            try {
                GeocodingResult result = attemptGeocode(term);
                if (result != null) {
                    log.info("Successfully geocoded '{}' using search term: '{}'", address, term);
                    return result;
                }
            } catch (Exception e) {
                log.debug("Failed to geocode term '{}': {}", term, e.getMessage());
                // Continue to next fallback
            }
        }
        
        log.warn("Failed to geocode address: {}", address);
        return null;
    }
    
    private GeocodingResult attemptGeocode(String address) {
        try {
            String encodedAddress = URLEncoder.encode(address, StandardCharsets.UTF_8);
            String url = String.format("%s?format=json&q=%s&limit=1", NOMINATIM_URL, encodedAddress);
            
            String response = restTemplate.getForObject(url, String.class);
            JsonNode results = objectMapper.readTree(response);
            
            if (results.isArray() && results.size() > 0) {
                JsonNode first = results.get(0);
                double latitude = first.get("lat").asDouble();
                double longitude = first.get("lon").asDouble();
                String displayName = first.has("display_name") ? first.get("display_name").asText() : address;
                
                return new GeocodingResult(latitude, longitude, displayName);
            }
            
            return null;
        } catch (Exception e) {
            log.debug("Geocoding attempt failed for '{}': {}", address, e.getMessage());
            return null;
        }
    }
    
    /**
     * Generate fallback search terms by progressively simplifying the address
     */
    private List<String> generateSearchFallbacks(String address) {
        List<String> fallbacks = new ArrayList<>();
        fallbacks.add(address); // Start with original
        
        String simplified = address;
        
        // Remove postal code patterns (e.g., C1430BKC, 1234, etc.)
        simplified = simplified.replaceAll(",?\\s*[A-Z]?\\d{4,5}[A-Z]{0,3}\\b", "");
        if (!simplified.equals(address)) {
            fallbacks.add(simplified.trim());
        }
        
        // Replace "Cdad. Autónoma de" or similar with just the city name
        simplified = simplified.replaceAll("(?i)Cdad\\.?\\s*Autónoma\\s*de\\s*", "");
        if (!fallbacks.contains(simplified.trim())) {
            fallbacks.add(simplified.trim());
        }
        
        // Remove "CABA" if present
        simplified = simplified.replaceAll("(?i),?\\s*CABA\\s*", "");
        if (!fallbacks.contains(simplified.trim())) {
            fallbacks.add(simplified.trim());
        }
        
        // Try just the street address and city (remove everything after second comma)
        String[] parts = address.split(",");
        if (parts.length > 2) {
            String simplified2 = parts[0] + ", " + parts[1];
            if (!fallbacks.contains(simplified2.trim())) {
                fallbacks.add(simplified2.trim());
            }
        }
        
        // Try just the city (last meaningful part)
        if (parts.length > 1) {
            String lastPart = parts[parts.length - 1].trim();
            // Remove postal codes from last part
            lastPart = lastPart.replaceAll("\\b\\d{4,5}\\b", "").trim();
            if (!lastPart.isEmpty() && !fallbacks.contains(lastPart)) {
                fallbacks.add(lastPart);
            }
        }
        
        return fallbacks;
    }
    
    /**
     * Result of a geocoding operation
     */
    public static class GeocodingResult {
        private final double latitude;
        private final double longitude;
        private final String displayName;
        
        public GeocodingResult(double latitude, double longitude, String displayName) {
            this.latitude = latitude;
            this.longitude = longitude;
            this.displayName = displayName;
        }
        
        public double getLatitude() {
            return latitude;
        }
        
        public double getLongitude() {
            return longitude;
        }
        
        public String getDisplayName() {
            return displayName;
        }
    }
}
