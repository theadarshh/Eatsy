package com.eatsy.controller;

import com.eatsy.dto.ApiResponse;
import com.eatsy.dto.UserDto;
import com.eatsy.entity.User;
import com.eatsy.exception.Exceptions.ResourceNotFoundException;
import com.eatsy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDto>> me(@AuthenticationPrincipal UserDetails principal) {
        User user = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(ApiResponse.success(toDto(user)));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserDto>> updateMe(
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody Map<String, String> body) {
        User user = userRepository.findByEmail(principal.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (body.containsKey("name")) user.setName(body.get("name"));
        if (body.containsKey("phone")) user.setPhone(body.get("phone"));
        if (body.containsKey("profileImage")) user.setProfileImage(body.get("profileImage"));
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Updated", toDto(user)));
    }

    private UserDto toDto(User u) {
        return UserDto.builder()
                .id(u.getId()).name(u.getName()).email(u.getEmail())
                .phone(u.getPhone()).role(u.getRole()).active(u.isActive())
                .profileImage(u.getProfileImage()).createdAt(u.getCreatedAt()).build();
    }
}
