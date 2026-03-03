package com.petmanagement.repository;

import com.petmanagement.model.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    Page<Comment> findByFlyerId(Long flyerId, Pageable pageable);
    
    // List version for cleanup operations
    List<Comment> findByFlyerId(Long flyerId);
}
