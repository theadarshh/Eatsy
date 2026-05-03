package com.eatsy.dto;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class AddToCartRequest {
    @NotNull public Long menuItemId;
    @NotNull @Min(1) public Integer quantity;
}
