package com.eatsy.service.impl;

import com.eatsy.dto.*;
import com.eatsy.entity.*;
import com.eatsy.exception.Exceptions.*;
import com.eatsy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final MenuItemRepository menuItemRepository;
    private final UserRepository userRepository;

    public CartDto getCart(Long userId) {
        Optional<Cart> cartOpt = cartRepository.findByUser_Id(userId);
        if (cartOpt.isEmpty()) {
            return CartDto.builder().items(List.of()).total(0.0).build();
        }
        return toDto(cartOpt.get());
    }

    @Transactional
    public CartDto addItem(Long userId, AddToCartRequest req) {
        MenuItem menuItem = menuItemRepository.findById(req.getMenuItemId())
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));
        if (!menuItem.isAvailable())
            throw new BadRequestException("Item is not available");

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Cart cart = cartRepository.findByUser_Id(userId).orElse(null);

        // If cart has items from a different restaurant, clear it first
        if (cart != null && cart.getRestaurant() != null
                && !cart.getRestaurant().getId().equals(menuItem.getRestaurant().getId())) {
            cart.getItems().clear();
            cart.setRestaurant(menuItem.getRestaurant());
        }

        if (cart == null) {
            cart = Cart.builder()
                    .user(user)
                    .restaurant(menuItem.getRestaurant())
                    .build();
        }

        Optional<CartItem> existingItem = cart.getItems().stream()
                .filter(ci -> ci.getMenuItem().getId().equals(req.getMenuItemId()))
                .findFirst();

        if (existingItem.isPresent()) {
            existingItem.get().setQuantity(existingItem.get().getQuantity() + req.getQuantity());
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .menuItem(menuItem)
                    .quantity(req.getQuantity())
                    .build();
            cart.getItems().add(newItem);
        }

        return toDto(cartRepository.save(cart));
    }

    @Transactional
    public CartDto updateItem(Long userId, Long cartItemId, int quantity) {
        Cart cart = cartRepository.findByUser_Id(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        if (quantity <= 0) {
            cart.getItems().removeIf(ci -> ci.getId().equals(cartItemId));
        } else {
            cart.getItems().stream()
                    .filter(ci -> ci.getId().equals(cartItemId))
                    .findFirst()
                    .ifPresent(ci -> ci.setQuantity(quantity));
        }
        return toDto(cartRepository.save(cart));
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.findByUser_Id(userId).ifPresent(cart -> {
            cart.getItems().clear();
            cart.setRestaurant(null);
            cartRepository.save(cart);
        });
    }

    // ── PUBLIC so other services/controllers can use it ──────────────────────
    public CartDto toDto(Cart cart) {
        List<CartItemDto> items = cart.getItems().stream()
                .map(ci -> CartItemDto.builder()
                        .id(ci.getId())
                        .menuItem(MenuItemDto.builder()
                                .id(ci.getMenuItem().getId())
                                .name(ci.getMenuItem().getName())
                                .price(ci.getMenuItem().getPrice())
                                .imageUrl(ci.getMenuItem().getImageUrl())
                                .isVeg(ci.getMenuItem().isVeg())
                                .build())
                        .quantity(ci.getQuantity())
                        .itemTotal(ci.getMenuItem().getPrice() * ci.getQuantity())
                        .build())
                .collect(Collectors.toList());

        double total = items.stream()
                .mapToDouble(i -> i.getItemTotal() != null ? i.getItemTotal() : 0.0)
                .sum();

        return CartDto.builder()
                .id(cart.getId())
                .restaurantId(cart.getRestaurant() != null ? cart.getRestaurant().getId() : null)
                .restaurantName(cart.getRestaurant() != null ? cart.getRestaurant().getName() : null)
                .items(items)
                .total(total)
                .build();
    }
}
