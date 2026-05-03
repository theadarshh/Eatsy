package com.eatsy.repository;
import com.eatsy.entity.Order;
import com.eatsy.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUser_IdOrderByCreatedAtDesc(Long userId);
    List<Order> findByRestaurant_IdOrderByCreatedAtDesc(Long restaurantId);
    List<Order> findByDeliveryPartner_IdOrderByCreatedAtDesc(Long deliveryPartnerId);
    List<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status);
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findByRestaurant_IdAndStatus(Long restaurantId, OrderStatus status);
    List<Order> findByDeliveryPartner_IdAndStatus(Long partnerId, OrderStatus status);
}
