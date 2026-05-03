package com.eatsy.controller;

import com.eatsy.dto.*;
import com.eatsy.entity.User;
import com.eatsy.enums.OrderStatus;
import com.eatsy.enums.UserRole;
import com.eatsy.exception.Exceptions.ResourceNotFoundException;
import com.eatsy.repository.*;
import com.eatsy.service.impl.OrderService;
import com.eatsy.service.impl.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final OrderRepository orderRepository;
    private final RestaurantService restaurantService;
    private final OrderService orderService;

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStats>> getStats() {
        DashboardStats stats = DashboardStats.builder()
                .totalUsers(userRepository.count())
                .totalRestaurants(restaurantRepository.count())
                .totalOrders(orderRepository.count())
                .totalRevenue(orderRepository.findAll().stream()
                        .filter(o -> o.getStatus() == OrderStatus.DELIVERED)
                        .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0).sum())
                .pendingOrders(orderRepository.findByStatusOrderByCreatedAtDesc(OrderStatus.PLACED).size())
                .activeDeliveryPartners(userRepository.findByRoleAndActive(UserRole.DELIVERY_PARTNER, true).size())
                .build();
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserDto>>> getAllUsers() {
        List<UserDto> users = userRepository.findAll().stream()
                .map(u -> UserDto.builder().id(u.getId()).name(u.getName()).email(u.getEmail())
                        .phone(u.getPhone()).role(u.getRole()).active(u.isActive())
                        .createdAt(u.getCreatedAt()).build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(users));
    }

    @PatchMapping("/users/{id}/toggle-active")
    public ResponseEntity<ApiResponse<Void>> toggleUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(!user.isActive());
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Toggled", null));
    }

    @GetMapping("/restaurants")
    public ResponseEntity<ApiResponse<List<RestaurantDto>>> getAllRestaurants() {
        List<RestaurantDto> list = restaurantRepository.findAll().stream()
                .map(restaurantService::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @PatchMapping("/restaurants/{id}/toggle-active")
    public ResponseEntity<ApiResponse<Void>> toggleRestaurant(@PathVariable Long id) {
        restaurantService.toggleActive(id);
        return ResponseEntity.ok(ApiResponse.success("Toggled", null));
    }

    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getAllOrders() {
        List<OrderDto> list = orderRepository.findAll().stream()
                .map(orderService::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/delivery-partners")
    public ResponseEntity<ApiResponse<List<UserDto>>> getDeliveryPartners() {
        List<UserDto> partners = userRepository.findByRole(UserRole.DELIVERY_PARTNER).stream()
                .map(u -> UserDto.builder().id(u.getId()).name(u.getName())
                        .email(u.getEmail()).phone(u.getPhone()).active(u.isActive()).build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(partners));
    }

    @PatchMapping("/orders/{id}/assign/{partnerId}")
    public ResponseEntity<ApiResponse<OrderDto>> assignPartner(
            @PathVariable Long id, @PathVariable Long partnerId) {
        return ResponseEntity.ok(ApiResponse.success("Assigned",
                orderService.assignDeliveryPartner(id, partnerId)));
    }
}
