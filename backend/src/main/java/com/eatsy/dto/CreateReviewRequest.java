package com.eatsy.dto;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateReviewRequest {
    @NotNull public Long restaurantId;
    public Long menuItemId;
    @NotNull public Long orderId;
    @NotNull @Min(1) @Max(5) public Integer rating;
    public String comment;
}
