package com.petmanagement.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "flyers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Flyer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private FlyerType type;
    
    @Enumerated(EnumType.STRING)
    private Pet.PetType petType;
    
    private String breed;
    
    private String petName;
    
    private Integer age;
    
    @Enumerated(EnumType.STRING)
    private Pet.Gender gender;
    
    @Column(nullable = false)
    private String location;
    
    private Double latitude;
    
    private Double longitude;
    
    @ElementCollection
    @CollectionTable(name = "flyer_images", joinColumns = @JoinColumn(name = "flyer_id"))
    @Column(name = "image_url")
    private List<String> imageUrls = new ArrayList<>();
    
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private FlyerStatus status;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id")
    private Pet pet;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "clinic_id")
    private VeterinaryClinic clinic;
    
    @OneToMany(mappedBy = "flyer", cascade = CascadeType.ALL)
    private Set<Comment> comments = new HashSet<>();
    
    @OneToMany(mappedBy = "flyer", cascade = CascadeType.ALL)
    private Set<Notification> notifications = new HashSet<>();
    
    private Boolean postedToTwitter = false;
    
    private Boolean postedToFacebook = false;
    
    private LocalDateTime lastSeenDate;
    
    private String contactEmail;
    
    private String contactPhone;
    
    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    private LocalDateTime updatedAt;
    
    public enum FlyerType {
        LOST,
        ADOPTION
    }
    
    public enum FlyerStatus {
        ACTIVE,
        RESOLVED,
        CLOSED
    }
}
