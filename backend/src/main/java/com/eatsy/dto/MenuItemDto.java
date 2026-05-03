package com.eatsy.dto;

import com.eatsy.enums.FoodCategory;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MenuItemDto {
    private Long id;
    private String name;
    private String description;
    private Double price;
    private String imageUrl;
    private FoodCategory category;
    private boolean available;

    @JsonProperty("isVeg")
    private boolean isVeg;

    private Double avgRating;
    private Long restaurantId;
    private String restaurantName;
}
