package com.eatsy.service.impl;

import com.eatsy.dto.*;
import com.eatsy.entity.*;
import com.eatsy.enums.OrderStatus;
import com.eatsy.enums.PaymentStatus;
import com.eatsy.enums.UserRole;
import com.eatsy.exception.Exceptions.*;
import com.eatsy.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final CartService cartService;

    @Transactional
    public OrderDto placeOrder(Long userId, PlaceOrderRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Restaurant restaurant = restaurantRepository.findById(req.getRestaurantId())
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found"));

        List<OrderItem> orderItems = req.getItems().stream().map(itemReq -> {
            MenuItem mi = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found: " + itemReq.getMenuItemId()));
            return OrderItem.builder()
                    .menuItem(mi)
                    .itemName(mi.getName())
                    .itemPrice(mi.getPrice())
                    .quantity(itemReq.getQuantity())
                    .totalPrice(mi.getPrice() * itemReq.getQuantity())
                    .build();
        }).collect(Collectors.toList());

        double subtotal = orderItems.stream().mapToDouble(OrderItem::getTotalPrice).sum();
        double deliveryFee = restaurant.getDeliveryFee() != null ? restaurant.getDeliveryFee() : 0.0;
        double tax = Math.round(subtotal * 0.05 * 100.0) / 100.0;
        double total = Math.round((subtotal + deliveryFee + tax) * 100.0) / 100.0;

        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .user(user)
                .restaurant(restaurant)
                .status(OrderStatus.PLACED)
                .paymentStatus(PaymentStatus.PENDING)
                .paymentMethod(req.getPaymentMethod())
                .subtotal(subtotal)
                .deliveryFee(deliveryFee)
                .tax(tax)
                .totalAmount(total)
                .deliveryAddress(req.getDeliveryAddress())
                .deliveryPhone(req.getDeliveryPhone())
                .otp(generateOtp())
                .estimatedDeliveryTime(restaurant.getEstimatedDeliveryTime())
                .build();

        orderItems.forEach(oi -> oi.setOrder(order));
        order.setItems(orderItems);

        Order saved = orderRepository.save(order);
        cartService.clearCart(userId);
        return toDto(saved);
    }

    public List<OrderDto> getUserOrders(Long userId) {
        return orderRepository.findByUser_IdOrderByCreatedAtDesc(userId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public OrderDto getOrder(Long orderId, Long userId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getUser().getId().equals(userId))
            throw new UnauthorizedException("Not your order");
        return toDto(order);
    }

    public List<OrderDto> getRestaurantOrders(Long restaurantId) {
        return orderRepository.findByRestaurant_IdOrderByCreatedAtDesc(restaurantId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<OrderDto> getDeliveryPartnerOrders(Long partnerId) {
        return orderRepository.findByDeliveryPartner_IdOrderByCreatedAtDesc(partnerId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public OrderDto updateStatus(Long orderId, String newStatus, Long actorId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        OrderStatus status = OrderStatus.valueOf(newStatus.toUpperCase());
        order.setStatus(status);
        if (status == OrderStatus.DELIVERED) {
            order.setDeliveredAt(LocalDateTime.now());
            order.setPaymentStatus(PaymentStatus.PAID);
        }
        return toDto(orderRepository.save(order));
    }

    @Transactional
    public OrderDto assignDeliveryPartner(Long orderId, Long partnerId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        User partner = userRepository.findById(partnerId)
                .orElseThrow(() -> new ResourceNotFoundException("Delivery partner not found"));
        if (partner.getRole() != UserRole.DELIVERY_PARTNER)
            throw new BadRequestException("User is not a delivery partner");
        order.setDeliveryPartner(partner);
        order.setStatus(OrderStatus.OUT_FOR_DELIVERY);
        return toDto(orderRepository.save(order));
    }

    @Transactional
    public OrderDto cancelOrder(Long orderId, Long userId, String reason) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getUser().getId().equals(userId))
            throw new UnauthorizedException("Not your order");
        if (order.getStatus() == OrderStatus.DELIVERED || order.getStatus() == OrderStatus.OUT_FOR_DELIVERY)
            throw new BadRequestException("Cannot cancel order at this stage");
        order.setStatus(OrderStatus.CANCELLED);
        order.setCancellationReason(reason);
        return toDto(orderRepository.save(order));
    }

    private String generateOrderNumber() {
        return "EAT-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
                + "-" + String.format("%04d", new Random().nextInt(9999) + 1);
    }

    private String generateOtp() {
        return String.format("%04d", new Random().nextInt(9000) + 1000);
    }

    // ── PUBLIC so AdminController and other callers can use it ──────────────
    public OrderDto toDto(Order o) {
        return OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .user(UserDto.builder()
                        .id(o.getUser().getId())
                        .name(o.getUser().getName())
                        .email(o.getUser().getEmail())
                        .phone(o.getUser().getPhone())
                        .build())
                .restaurant(RestaurantDto.builder()
                        .id(o.getRestaurant().getId())
                        .name(o.getRestaurant().getName())
                        .imageUrl(o.getRestaurant().getImageUrl())
                        .estimatedDeliveryTime(o.getRestaurant().getEstimatedDeliveryTime())
                        .build())
                .deliveryPartner(o.getDeliveryPartner() != null ? UserDto.builder()
                        .id(o.getDeliveryPartner().getId())
                        .name(o.getDeliveryPartner().getName())
                        .phone(o.getDeliveryPartner().getPhone())
                        .build() : null)
                .items(o.getItems() != null ? o.getItems().stream().map(oi -> OrderItemDto.builder()
                        .id(oi.getId())
                        .itemName(oi.getItemName())
                        .itemPrice(oi.getItemPrice())
                        .quantity(oi.getQuantity())
                        .totalPrice(oi.getTotalPrice())
                        .build()).collect(Collectors.toList()) : List.of())
                .status(o.getStatus())
                .paymentStatus(o.getPaymentStatus())
                .paymentMethod(o.getPaymentMethod())
                .subtotal(o.getSubtotal())
                .deliveryFee(o.getDeliveryFee())
                .tax(o.getTax())
                .totalAmount(o.getTotalAmount())
                .deliveryAddress(o.getDeliveryAddress())
                .deliveryPhone(o.getDeliveryPhone())
                .otp(o.getOtp())
                .estimatedDeliveryTime(o.getEstimatedDeliveryTime())
                .deliveredAt(o.getDeliveredAt())
                .createdAt(o.getCreatedAt())
                .build();
    }
}
