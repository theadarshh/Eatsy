package com.eatsy.dto;
import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CartDto {
    private Long id;
    private Long restaurantId;
    private String restaurantName;
    private List<CartItemDto> items;
    private Double total;
}
