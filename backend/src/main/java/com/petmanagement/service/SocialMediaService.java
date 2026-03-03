package com.petmanagement.service;

import com.petmanagement.model.Flyer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class SocialMediaService {
    
    @Value("${social.twitter.api-key:}")
    private String twitterApiKey;
    
    @Value("${social.twitter.api-secret:}")
    private String twitterApiSecret;
    
    @Value("${social.twitter.access-token:}")
    private String twitterAccessToken;
    
    @Value("${social.twitter.access-token-secret:}")
    private String twitterAccessTokenSecret;
    
    @Value("${social.facebook.app-id:}")
    private String facebookAppId;
    
    @Value("${social.facebook.access-token:}")
    private String facebookAccessToken;
    
    @Value("${app.base-url}")
    private String baseUrl;
    
    public boolean postToTwitter(Flyer flyer) {
        try {
            if (isTwitterConfigured()) {
                // Twitter API v2 integration would go here
                // For now, we'll simulate the post
                String message = buildTweetMessage(flyer);
                
                log.info("Would post to Twitter: {}", message);
                // TODO: Implement actual Twitter API v2 call using RestTemplate or HttpClient
                // POST to https://api.twitter.com/2/tweets
                // with OAuth 1.0a authentication
                
                log.info("Successfully simulated posting flyer {} to Twitter", flyer.getId());
                return true;
            } else {
                log.warn("Twitter not configured. Simulating post for flyer {}", flyer.getId());
                // In development, simulate successful post
                return true;
            }
        } catch (Exception e) {
            log.error("Error posting to Twitter", e);
            return false;
        }
    }
    
    public boolean postToFacebook(Flyer flyer) {
        try {
            if (isFacebookConfigured()) {
                // Facebook Graph API integration
                // For simplicity, we'll log this as a placeholder
                // You would use Facebook SDK or RestTemplate to post
                
                String message = buildFacebookMessage(flyer);
                
                log.info("Would post to Facebook: {}", message);
                // TODO: Implement actual Facebook Graph API call
                // POST to https://graph.facebook.com/v12.0/me/feed
                // with access_token and message
                
                return true;
            } else {
                log.warn("Facebook not configured. Simulating post for flyer {}", flyer.getId());
                return true;
            }
        } catch (Exception e) {
            log.error("Error posting to Facebook", e);
            return false;
        }
    }
    
    private String buildTweetMessage(Flyer flyer) {
        StringBuilder message = new StringBuilder();
        
        if (flyer.getType() == Flyer.FlyerType.LOST) {
            message.append("🚨 LOST PET ALERT 🚨\n");
        } else {
            message.append("🏠 ADOPTION OPPORTUNITY 🏠\n");
        }
        
        message.append("\n").append(flyer.getTitle()).append("\n");
        
        if (flyer.getPetType() != null) {
            message.append("Type: ").append(flyer.getPetType()).append("\n");
        }
        
        if (flyer.getBreed() != null) {
            message.append("Breed: ").append(flyer.getBreed()).append("\n");
        }
        
        message.append("Location: ").append(flyer.getLocation()).append("\n");
        message.append("\n").append(baseUrl).append("/flyers/").append(flyer.getId());
        
        // Twitter has a 280 character limit
        if (message.length() > 280) {
            return message.substring(0, 277) + "...";
        }
        
        return message.toString();
    }
    
    private String buildFacebookMessage(Flyer flyer) {
        StringBuilder message = new StringBuilder();
        
        if (flyer.getType() == Flyer.FlyerType.LOST) {
            message.append("🚨 LOST PET ALERT 🚨\n\n");
        } else {
            message.append("🏠 PET AVAILABLE FOR ADOPTION 🏠\n\n");
        }
        
        message.append(flyer.getTitle()).append("\n\n");
        message.append(flyer.getDescription()).append("\n\n");
        
        if (flyer.getPetType() != null) {
            message.append("🐾 Type: ").append(flyer.getPetType()).append("\n");
        }
        
        if (flyer.getBreed() != null) {
            message.append("🐕 Breed: ").append(flyer.getBreed()).append("\n");
        }
        
        if (flyer.getAge() != null) {
            message.append("📅 Age: ").append(flyer.getAge()).append(" years\n");
        }
        
        message.append("📍 Location: ").append(flyer.getLocation()).append("\n\n");
        
        if (flyer.getContactEmail() != null) {
            message.append("📧 Contact: ").append(flyer.getContactEmail()).append("\n");
        }
        
        message.append("\nView full details: ").append(baseUrl).append("/flyers/").append(flyer.getId());
        
        return message.toString();
    }
    
    private boolean isTwitterConfigured() {
        return twitterApiKey != null && !twitterApiKey.isEmpty() &&
               twitterApiSecret != null && !twitterApiSecret.isEmpty() &&
               twitterAccessToken != null && !twitterAccessToken.isEmpty() &&
               twitterAccessTokenSecret != null && !twitterAccessTokenSecret.isEmpty();
    }
    
    private boolean isFacebookConfigured() {
        return facebookAppId != null && !facebookAppId.isEmpty() &&
               facebookAccessToken != null && !facebookAccessToken.isEmpty();
    }
}
