package com.eatsy.dto;
import com.eatsy.enums.UserRole;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String profileImage;
    private UserRole role;
    private boolean active;
    private LocalDateTime createdAt;
}
