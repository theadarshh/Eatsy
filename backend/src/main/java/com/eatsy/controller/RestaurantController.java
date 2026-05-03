package com.eatsy.controller;

import com.eatsy.dto.*;
import com.eatsy.repository.UserRepository;
import com.eatsy.service.impl.RestaurantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/restaurants")
@RequiredArgsConstructor
public class RestaurantController {

    private final RestaurantService restaurantService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<RestaurantDto>>> getAll(
            @RequestParam(required = false) String search) {
        List<RestaurantDto> list = (search != null && !search.isBlank())
                ? restaurantService.search(search) : restaurantService.getAllActive();
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RestaurantDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(restaurantService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('RESTAURANT_OWNER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RestaurantDto>> create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateRestaurantRequest req) {
        Long ownerId = getUserId(principal);
        return ResponseEntity.ok(ApiResponse.success("Restaurant created", restaurantService.create(ownerId, req)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<ApiResponse<RestaurantDto>> update(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateRestaurantRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Updated",
                restaurantService.update(id, getUserId(principal), req)));
    }

    @PatchMapping("/{id}/toggle-open")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<ApiResponse<Void>> toggleOpen(
            @PathVariable Long id, @AuthenticationPrincipal UserDetails principal) {
        restaurantService.toggleOpen(id, getUserId(principal));
        return ResponseEntity.ok(ApiResponse.success("Toggled", null));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<ApiResponse<RestaurantDto>> myRestaurant(
            @AuthenticationPrincipal UserDetails principal) {
        return ResponseEntity.ok(ApiResponse.success(restaurantService.getByOwner(getUserId(principal))));
    }

    private Long getUserId(UserDetails principal) {
        return userRepository.findByEmail(principal.getUsername()).orElseThrow().getId();
    }
}
