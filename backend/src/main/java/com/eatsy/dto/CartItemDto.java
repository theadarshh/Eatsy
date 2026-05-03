package com.eatsy.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CartItemDto {
    private Long id;
    private MenuItemDto menuItem;
    private Integer quantity;
    private Double itemTotal;
}
