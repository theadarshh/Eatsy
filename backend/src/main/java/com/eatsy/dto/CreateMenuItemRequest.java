package com.eatsy.dto;

import com.eatsy.enums.FoodCategory;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class CreateMenuItemRequest {

    @NotBlank
    public String name;

    public String description;

    @NotNull
    @Positive
    public Double price;

    public String imageUrl;

    public FoodCategory category;

    @JsonProperty("isVeg")
    public boolean veg;
}
