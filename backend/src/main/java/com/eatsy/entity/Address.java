package com.eatsy.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "addresses")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Address {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private String label; // Home, Work, Other
    private String fullAddress;
    private String city;
    private String pincode;
    private Double latitude;
    private Double longitude;

    @Builder.Default
    private boolean isDefault = false;
}
