package com.eatsy.dto;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PaymentOrderResponse {
    private String razorpayOrderId;
    private Double amount;
    private String currency;
    private String keyId;
}
