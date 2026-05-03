package com.eatsy.service.impl;

import com.eatsy.dto.*;
import com.eatsy.entity.Restaurant;
import com.eatsy.entity.User;
import com.eatsy.exception.Exceptions.*;
import com.eatsy.repository.RestaurantRepository;
import com.eatsy.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RestaurantService {

    private final RestaurantRepository restaurantRepository;
    private final UserRepository userRepository;

    public List<RestaurantDto> getAllActive() {
        return restaurantRepository.findByActiveTrue()
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<RestaurantDto> search(String query) {
        return restaurantRepository.searchRestaurants(query)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public RestaurantDto getById(Long id) {
        return toDto(restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found")));
    }

    public RestaurantDto getByOwner(Long ownerId) {
        return restaurantRepository.findFirstByOwner_Id(ownerId)
                .map(this::toDto)
                .orElseThrow(() -> new ResourceNotFoundException("No restaurant found for this owner"));
    }

    public RestaurantDto create(Long ownerId, CreateRestaurantRequest req) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
        Restaurant r = Restaurant.builder()
                .name(req.getName())
                .description(req.getDescription())
                .imageUrl(req.getImageUrl())
                .cuisineType(req.getCuisineType())
                .address(req.getAddress())
                .city(req.getCity())
                .pincode(req.getPincode())
                .contactPhone(req.getContactPhone())
                .openingTime(req.getOpeningTime())
                .closingTime(req.getClosingTime())
                .estimatedDeliveryTime(req.getEstimatedDeliveryTime())
                .deliveryFee(req.getDeliveryFee() != null ? req.getDeliveryFee() : 0.0)
                .minimumOrder(req.getMinimumOrder() != null ? req.getMinimumOrder() : 0.0)
                .owner(owner)
                .active(true)
                .open(true)
                .build();
        return toDto(restaurantRepository.save(r));
    }

    public RestaurantDto update(Long id, Long ownerId, CreateRestaurantRequest req) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found"));
        if (!r.getOwner().getId().equals(ownerId))
            throw new UnauthorizedException("Not your restaurant");

        r.setName(req.getName());
        r.setDescription(req.getDescription());
        r.setImageUrl(req.getImageUrl());
        r.setCuisineType(req.getCuisineType());
        r.setAddress(req.getAddress());
        r.setCity(req.getCity());
        if (req.getPincode() != null) r.setPincode(req.getPincode());
        if (req.getContactPhone() != null) r.setContactPhone(req.getContactPhone());
        if (req.getOpeningTime() != null) r.setOpeningTime(req.getOpeningTime());
        if (req.getClosingTime() != null) r.setClosingTime(req.getClosingTime());
        if (req.getEstimatedDeliveryTime() != null)
            r.setEstimatedDeliveryTime(req.getEstimatedDeliveryTime());
        if (req.getDeliveryFee() != null) r.setDeliveryFee(req.getDeliveryFee());
        if (req.getMinimumOrder() != null) r.setMinimumOrder(req.getMinimumOrder());

        return toDto(restaurantRepository.save(r));
    }

    public void toggleActive(Long id) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found"));
        r.setActive(!r.isActive());
        restaurantRepository.save(r);
    }

    public void toggleOpen(Long id, Long ownerId) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found"));
        if (!r.getOwner().getId().equals(ownerId))
            throw new UnauthorizedException("Not your restaurant");
        r.setOpen(!r.isOpen());
        restaurantRepository.save(r);
    }

    // ── PUBLIC so AdminController can use it ─────────────────────────────────
    public RestaurantDto toDto(Restaurant r) {
        UserDto ownerDto = UserDto.builder()
                .id(r.getOwner().getId())
                .name(r.getOwner().getName())
                .email(r.getOwner().getEmail())
                .build();

        return RestaurantDto.builder()
                .id(r.getId())
                .name(r.getName())
                .description(r.getDescription())
                .imageUrl(r.getImageUrl())
                .cuisineType(r.getCuisineType())
                .address(r.getAddress())
                .city(r.getCity())
                .pincode(r.getPincode())
                .contactPhone(r.getContactPhone())
                .active(r.isActive())
                .isOpen(r.isOpen())                   // uses renamed field
                .avgRating(r.getAvgRating())
                .totalRatings(r.getTotalRatings())
                .openingTime(r.getOpeningTime())
                .closingTime(r.getClosingTime())
                .estimatedDeliveryTime(r.getEstimatedDeliveryTime())
                .deliveryFee(r.getDeliveryFee())
                .minimumOrder(r.getMinimumOrder())
                .owner(ownerDto)
                .createdAt(r.getCreatedAt())
                .build();
    }
}
