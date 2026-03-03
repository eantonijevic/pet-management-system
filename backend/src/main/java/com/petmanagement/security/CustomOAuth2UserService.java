package com.petmanagement.security;

import com.petmanagement.model.User;
import com.petmanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oauth2User = super.loadUser(userRequest);
        
        try {
            return processOAuth2User(userRequest, oauth2User);
        } catch (Exception ex) {
            throw new OAuth2AuthenticationException(ex.getMessage());
        }
    }

    private OAuth2User processOAuth2User(OAuth2UserRequest userRequest, OAuth2User oauth2User) {
        
        OAuth2UserInfo oAuth2UserInfo = new GoogleOAuth2UserInfo(oauth2User.getAttributes());
        
        if (oAuth2UserInfo.getEmail() == null || oAuth2UserInfo.getEmail().isEmpty()) {
            throw new RuntimeException("Email not found from OAuth2 provider");
        }

        Optional<User> userOptional = userRepository.findByEmail(oAuth2UserInfo.getEmail());
        User user;
        boolean isNewUser = false;
        
        if (userOptional.isPresent()) {
            user = userOptional.get();
            // Link OAuth account to existing LOCAL account or update existing OAuth account
            if (!user.getProvider().equals(User.AuthProvider.GOOGLE)) {
                // Account exists with LOCAL provider - link it to Google OAuth
                user.setProvider(User.AuthProvider.GOOGLE);
                user.setProviderId(oAuth2UserInfo.getId());
            }
            user = updateExistingUser(user, oAuth2UserInfo);
        } else {
            // Register new user
            user = registerNewUser(oAuth2UserInfo);
            isNewUser = true;
        }

        return new CustomOAuth2User(oauth2User.getAttributes(), user, isNewUser);
    }

    private User registerNewUser(OAuth2UserInfo oAuth2UserInfo) {
        User user = new User();
        
        GoogleOAuth2UserInfo googleInfo = (GoogleOAuth2UserInfo) oAuth2UserInfo;
        
        user.setProvider(User.AuthProvider.GOOGLE);
        user.setProviderId(oAuth2UserInfo.getId());
        user.setEmail(oAuth2UserInfo.getEmail());
        user.setFirstName(googleInfo.getGivenName() != null ? googleInfo.getGivenName() : "");
        user.setLastName(googleInfo.getFamilyName() != null ? googleInfo.getFamilyName() : "");
        user.setPassword(""); // No password for OAuth users
        user.setProfileImageUrl(oAuth2UserInfo.getImageUrl());
        user.setRole(User.UserRole.USER);
        user.setEnabled(true);
        
        return userRepository.save(user);
    }

    private User updateExistingUser(User existingUser, OAuth2UserInfo oAuth2UserInfo) {
        GoogleOAuth2UserInfo googleInfo = (GoogleOAuth2UserInfo) oAuth2UserInfo;
        
        existingUser.setFirstName(googleInfo.getGivenName() != null ? googleInfo.getGivenName() : existingUser.getFirstName());
        existingUser.setLastName(googleInfo.getFamilyName() != null ? googleInfo.getFamilyName() : existingUser.getLastName());
        existingUser.setProfileImageUrl(oAuth2UserInfo.getImageUrl());
        
        return userRepository.save(existingUser);
    }
}
