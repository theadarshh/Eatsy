package com.eatsy.service.impl;

import com.eatsy.dto.*;
import com.eatsy.entity.MenuItem;
import com.eatsy.entity.Restaurant;
import com.eatsy.exception.Exceptions.*;
import com.eatsy.repository.MenuItemRepository;
import com.eatsy.repository.RestaurantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MenuItemService {

    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;

    public List<MenuItemDto> getMenuByRestaurant(Long restaurantId) {
        return menuItemRepository.findByRestaurant_Id(restaurantId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<MenuItemDto> getAvailableMenu(Long restaurantId) {
        return menuItemRepository.findByRestaurant_IdAndAvailableTrue(restaurantId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public MenuItemDto getById(Long id) {
        return toDto(menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found")));
    }

    public MenuItemDto create(Long restaurantId, Long ownerId, CreateMenuItemRequest req) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found"));
        if (!restaurant.getOwner().getId().equals(ownerId))
            throw new UnauthorizedException("Not your restaurant");

        MenuItem item = MenuItem.builder()
                .name(req.getName())
                .description(req.getDescription())
                .price(req.getPrice())
                .imageUrl(req.getImageUrl())
                .category(req.getCategory())
                .veg(req.isVeg())
                .available(true)
                .restaurant(restaurant)
                .build();
        return toDto(menuItemRepository.save(item));
    }

    public MenuItemDto update(Long itemId, Long ownerId, CreateMenuItemRequest req) {
        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        if (!item.getRestaurant().getOwner().getId().equals(ownerId))
            throw new UnauthorizedException("Not your menu item");

        item.setName(req.getName());
        item.setDescription(req.getDescription());
        item.setPrice(req.getPrice());
        item.setImageUrl(req.getImageUrl());
        item.setCategory(req.getCategory());
        item.setVeg(req.isVeg());
        return toDto(menuItemRepository.save(item));
    }

    public void toggleAvailability(Long itemId, Long ownerId) {
        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        if (!item.getRestaurant().getOwner().getId().equals(ownerId))
            throw new UnauthorizedException("Not your menu item");
        item.setAvailable(!item.isAvailable());
        menuItemRepository.save(item);
    }

    public void delete(Long itemId, Long ownerId) {
        MenuItem item = menuItemRepository.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        if (!item.getRestaurant().getOwner().getId().equals(ownerId))
            throw new UnauthorizedException("Not your menu item");
        menuItemRepository.delete(item);
    }

    // ── PUBLIC so AdminController and other callers can use it ───────────────
    public MenuItemDto toDto(MenuItem m) {
        return MenuItemDto.builder()
                .id(m.getId())
                .name(m.getName())
                .description(m.getDescription())
                .price(m.getPrice())
                .imageUrl(m.getImageUrl())
                .category(m.getCategory())
                .available(m.isAvailable())
                .isVeg(m.isVeg())
                .avgRating(m.getAvgRating())
                .restaurantId(m.getRestaurant().getId())
                .restaurantName(m.getRestaurant().getName())
                .build();
    }
}
