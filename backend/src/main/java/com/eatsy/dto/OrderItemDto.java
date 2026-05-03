package com.eatsy.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OrderItemDto {
    private Long id;
    private String itemName;
    private Double itemPrice;
    private Integer quantity;
    private Double totalPrice;
}
