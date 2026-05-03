package com.eatsy.dto;
import lombok.Data;

@Data
public class OrderItemRequest {
    public Long menuItemId;
    public Integer quantity;
}
