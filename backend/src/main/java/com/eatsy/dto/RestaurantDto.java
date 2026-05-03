package com.eatsy.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RestaurantDto {
    private Long id;
    private String name;
    private String description;
    private String imageUrl;
    private String cuisineType;
    private String address;
    private String city;
    private String pincode;
    private String contactPhone;
    private boolean active;

    @JsonProperty("isOpen")
    private boolean isOpen;

    private Double avgRating;
    private int totalRatings;
    private String openingTime;
    private String closingTime;
    private String estimatedDeliveryTime;
    private Double deliveryFee;
    private Double minimumOrder;
    private UserDto owner;
    private LocalDateTime createdAt;
}
