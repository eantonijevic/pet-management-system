package com.petmanagement.controller;

import com.petmanagement.dto.CommentDTO;
import com.petmanagement.model.Comment;
import com.petmanagement.model.Flyer;
import com.petmanagement.model.User;
import com.petmanagement.repository.CommentRepository;
import com.petmanagement.repository.FlyerRepository;
import com.petmanagement.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.format.DateTimeFormatter;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CommentController {
    
    private final CommentRepository commentRepository;
    private final FlyerRepository flyerRepository;
    private final AuthService authService;
    
    @PostMapping
    public ResponseEntity<CommentDTO> createComment(@Valid @RequestBody Map<String, String> request) {
        User currentUser = authService.getCurrentUser();
        
        Long flyerId = Long.parseLong(request.get("flyerId"));
        String content = request.get("content");
        
        Flyer flyer = flyerRepository.findById(flyerId)
                .orElseThrow(() -> new RuntimeException("Flyer not found"));
        
        Comment comment = new Comment();
        comment.setContent(content);
        comment.setFlyer(flyer);
        comment.setUser(currentUser);
        
        comment = commentRepository.save(comment);
        
        return ResponseEntity.ok(mapToDto(comment));
    }
    
    @GetMapping("/flyer/{flyerId}")
    public ResponseEntity<Page<CommentDTO>> getFlyerComments(
            @PathVariable Long flyerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<CommentDTO> comments = commentRepository.findByFlyerId(flyerId, pageable)
                .map(this::mapToDto);
        return ResponseEntity.ok(comments);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id) {
        User currentUser = authService.getCurrentUser();
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found"));
        
        if (!comment.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Unauthorized to delete this comment");
        }
        
        commentRepository.delete(comment);
        return ResponseEntity.ok(Map.of("message", "Comment deleted successfully"));
    }
    
    private CommentDTO mapToDto(Comment comment) {
        CommentDTO dto = new CommentDTO();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        dto.setFlyerId(comment.getFlyer().getId());
        dto.setUserId(comment.getUser().getId());
        dto.setUserName(comment.getUser().getFirstName() + " " + comment.getUser().getLastName());
        dto.setUserFirstName(comment.getUser().getFirstName());
        dto.setUserLastName(comment.getUser().getLastName());
        dto.setUserEmail(comment.getUser().getEmail());
        dto.setUserProfileImage(comment.getUser().getProfileImageUrl());
        dto.setCreatedAt(comment.getCreatedAt().format(DateTimeFormatter.ISO_DATE_TIME));
        return dto;
    }
}
