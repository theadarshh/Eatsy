package com.eatsy.dto;
import com.eatsy.enums.OrderStatus;
import com.eatsy.enums.PaymentStatus;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class OrderDto {
    private Long id;
    private String orderNumber;
    private UserDto user;
    private RestaurantDto restaurant;
    private UserDto deliveryPartner;
    private List<OrderItemDto> items;
    private OrderStatus status;
    private PaymentStatus paymentStatus;
    private String paymentMethod;
    private Double subtotal;
    private Double deliveryFee;
    private Double tax;
    private Double totalAmount;
    private String deliveryAddress;
    private String deliveryPhone;
    private String otp;
    private String estimatedDeliveryTime;
    private LocalDateTime deliveredAt;
    private LocalDateTime createdAt;
}
