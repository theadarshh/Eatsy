package com.eatsy.controller;

import com.eatsy.dto.*;
import com.eatsy.repository.UserRepository;
import com.eatsy.service.impl.MenuItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/menu")
@RequiredArgsConstructor
public class MenuController {

    private final MenuItemService menuItemService;
    private final UserRepository userRepository;

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<ApiResponse<List<MenuItemDto>>> getMenu(@PathVariable Long restaurantId) {
        return ResponseEntity.ok(ApiResponse.success(menuItemService.getAvailableMenu(restaurantId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MenuItemDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(menuItemService.getById(id)));
    }

    @PostMapping("/restaurant/{restaurantId}")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<ApiResponse<MenuItemDto>> create(
            @PathVariable Long restaurantId,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateMenuItemRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Created",
                menuItemService.create(restaurantId, getUserId(principal), req)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<ApiResponse<MenuItemDto>> update(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody CreateMenuItemRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Updated",
                menuItemService.update(id, getUserId(principal), req)));
    }

    @PatchMapping("/{id}/toggle-availability")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<ApiResponse<Void>> toggle(
            @PathVariable Long id, @AuthenticationPrincipal UserDetails principal) {
        menuItemService.toggleAvailability(id, getUserId(principal));
        return ResponseEntity.ok(ApiResponse.success("Toggled", null));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RESTAURANT_OWNER')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id, @AuthenticationPrincipal UserDetails principal) {
        menuItemService.delete(id, getUserId(principal));
        return ResponseEntity.ok(ApiResponse.success("Deleted", null));
    }

    private Long getUserId(UserDetails principal) {
        return userRepository.findByEmail(principal.getUsername()).orElseThrow().getId();
    }
}
