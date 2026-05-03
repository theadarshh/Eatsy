package com.eatsy.controller;

import com.eatsy.dto.*;
import com.eatsy.repository.UserRepository;
import com.eatsy.service.impl.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
@PreAuthorize("hasRole('CUSTOMER')")
public class CartController {

    private final CartService cartService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<CartDto>> getCart(@AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.success(cartService.getCart(getUserId(principal))));
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<CartDto>> addItem(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody AddToCartRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Added", cartService.addItem(getUserId(principal), req)));
    }

    @PutMapping("/item/{cartItemId}")
    public ResponseEntity<ApiResponse<CartDto>> updateItem(
            @PathVariable Long cartItemId,
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok(ApiResponse.success(
                cartService.updateItem(getUserId(principal), cartItemId, body.get("quantity"))));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart(@AuthenticationPrincipal UserDetails principal) {
        cartService.clearCart(getUserId(principal));
        return ResponseEntity.ok(ApiResponse.success("Cleared", null));
    }

    private Long getUserId(UserDetails principal) {
        return userRepository.findByEmail(principal.getUsername()).orElseThrow().getId();
    }
}
