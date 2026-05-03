package com.eatsy.dto;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateRestaurantRequest {
    @NotBlank public String name;
    public String description;
    public String imageUrl;
    public String cuisineType;
    @NotBlank public String address;
    @NotBlank public String city;
    public String pincode;
    public String contactPhone;
    public String openingTime;
    public String closingTime;
    public String estimatedDeliveryTime;
    public Double deliveryFee;
    public Double minimumOrder;
}
