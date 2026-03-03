package com.petmanagement.controller;

import com.petmanagement.model.Flyer;
import com.petmanagement.repository.FlyerRepository;
import com.petmanagement.service.SocialMediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/social-media")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SocialMediaController {
    
    private final SocialMediaService socialMediaService;
    private final FlyerRepository flyerRepository;
    
    @PostMapping("/flyers/{flyerId}/post-twitter")
    public ResponseEntity<?> postToTwitter(@PathVariable Long flyerId) {
        Flyer flyer = flyerRepository.findById(flyerId)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        boolean success = socialMediaService.postToTwitter(flyer);
        
        if (success) {
            flyer.setPostedToTwitter(true);
            flyerRepository.save(flyer);
            return ResponseEntity.ok(Map.of("message", "Successfully posted to Twitter"));
        } else {
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Failed to post to Twitter"));
        }
    }
    
    @PostMapping("/flyers/{flyerId}/post-facebook")
    public ResponseEntity<?> postToFacebook(@PathVariable Long flyerId) {
        Flyer flyer = flyerRepository.findById(flyerId)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        boolean success = socialMediaService.postToFacebook(flyer);
        
        if (success) {
            flyer.setPostedToFacebook(true);
            flyerRepository.save(flyer);
            return ResponseEntity.ok(Map.of("message", "Successfully posted to Facebook"));
        } else {
            return ResponseEntity.status(500)
                    .body(Map.of("message", "Failed to post to Facebook"));
        }
    }
    
    @PostMapping("/flyers/{flyerId}/post-all")
    public ResponseEntity<?> postToAllPlatforms(@PathVariable Long flyerId) {
        Flyer flyer = flyerRepository.findById(flyerId)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        boolean twitterSuccess = socialMediaService.postToTwitter(flyer);
        boolean facebookSuccess = socialMediaService.postToFacebook(flyer);
        
        if (twitterSuccess) flyer.setPostedToTwitter(true);
        if (facebookSuccess) flyer.setPostedToFacebook(true);
        
        flyerRepository.save(flyer);
        
        return ResponseEntity.ok(Map.of(
                "message", "Posting completed",
                "twitter", twitterSuccess ? "success" : "failed",
                "facebook", facebookSuccess ? "success" : "failed"
        ));
    }
}
