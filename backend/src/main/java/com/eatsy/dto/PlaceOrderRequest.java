package com.eatsy.dto;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class PlaceOrderRequest {
    @NotNull public Long restaurantId;
    @NotBlank public String deliveryAddress;
    @NotBlank public String deliveryPhone;
    @NotBlank public String paymentMethod;
    public List<OrderItemRequest> items;
}
