package com.petmanagement.dto;

import lombok.Data;

@Data
public class CommentDTO {
    private Long id;
    private String content;
    private Long flyerId;
    private Long userId;
    private String userName;
    private String userFirstName;
    private String userLastName;
    private String userEmail;
    private String userProfileImage;
    private String createdAt;
}
