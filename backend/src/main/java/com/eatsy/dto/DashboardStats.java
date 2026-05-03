package com.eatsy.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardStats {
    private long totalUsers;
    private long totalRestaurants;
    private long totalOrders;
    private Double totalRevenue;
    private long pendingOrders;
    private long activeDeliveryPartners;
}
