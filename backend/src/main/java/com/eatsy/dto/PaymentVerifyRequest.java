package com.eatsy.dto;
import lombok.Data;

@Data
public class PaymentVerifyRequest {
    public String razorpayOrderId;
    public String razorpayPaymentId;
    public String razorpaySignature;
    public Long orderId;
}
