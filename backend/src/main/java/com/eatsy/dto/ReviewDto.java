package com.eatsy.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ReviewDto {
    private Long id;
    private String userName;
    private String userImage;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
