package com.eatsy.controller;

import com.eatsy.dto.*;
import com.eatsy.repository.UserRepository;
import com.eatsy.service.impl.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderDto>> placeOrder(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody PlaceOrderRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Order placed!",
                orderService.placeOrder(getUserId(principal), req)));
    }

    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> myOrders(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getUserOrders(getUserId(principal))));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<OrderDto>> getOrder(
            @PathVariable Long id, @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getOrder(id, getUserId(principal))));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<OrderDto>> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success("Cancelled",
                orderService.cancelOrder(id, getUserId(principal), body.get("reason"))));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RESTAURANT_OWNER') or hasRole('DELIVERY_PARTNER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OrderDto>> updateStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails principal,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(ApiResponse.success("Updated",
                orderService.updateStatus(id, body.get("status"), getUserId(principal))));
    }

    @GetMapping("/restaurant/{restaurantId}")
    @PreAuthorize("hasRole('RESTAURANT_OWNER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> restaurantOrders(@PathVariable Long restaurantId) {
        return ResponseEntity.ok(ApiResponse.success(orderService.getRestaurantOrders(restaurantId)));
    }

    @GetMapping("/my-deliveries")
    @PreAuthorize("hasRole('DELIVERY_PARTNER')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> myDeliveries(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getDeliveryPartnerOrders(getUserId(principal))));
    }

    private Long getUserId(UserDetails principal) {
        return userRepository.findByEmail(principal.getUsername()).orElseThrow().getId();
    }
}
