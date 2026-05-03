package com.eatsy.controller;

import com.eatsy.dto.ApiResponse;
import com.eatsy.dto.PaymentOrderResponse;
import com.eatsy.dto.PaymentVerifyRequest;
import com.eatsy.entity.Order;
import com.eatsy.enums.PaymentStatus;
import com.eatsy.exception.Exceptions.ResourceNotFoundException;
import com.eatsy.repository.OrderRepository;
import com.eatsy.repository.UserRepository;
import com.razorpay.RazorpayClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    @Value("${razorpay.key-id}")
    private String keyId;

    @Value("${razorpay.key-secret}")
    private String keySecret;

    @PostMapping("/create-order/{orderId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<PaymentOrderResponse>> createPaymentOrder(
            @PathVariable Long orderId,
            @AuthenticationPrincipal UserDetails principal) {
        try {
            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

            RazorpayClient client = new RazorpayClient(keyId, keySecret);
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (order.getTotalAmount() * 100)); // in paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", order.getOrderNumber());

            com.razorpay.Order razorpayOrder = client.orders.create(orderRequest);
            String rzpOrderId = razorpayOrder.get("id");

            order.setRazorpayOrderId(rzpOrderId);
            orderRepository.save(order);

            PaymentOrderResponse response = PaymentOrderResponse.builder()
                    .razorpayOrderId(rzpOrderId)
                    .amount(order.getTotalAmount())
                    .currency("INR")
                    .keyId(keyId)
                    .build();

            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            log.error("Failed to create Razorpay order: {}", e.getMessage());
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error("Payment initiation failed: " + e.getMessage()));
        }
    }

    @PostMapping("/verify")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<ApiResponse<String>> verifyPayment(@RequestBody PaymentVerifyRequest req) {
        try {
            // Verify Razorpay signature
            String data = req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId();
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(keySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            String generated = HexFormat.of().formatHex(hash);

            if (!generated.equals(req.getRazorpaySignature())) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Payment verification failed"));
            }

            Order order = orderRepository.findById(req.getOrderId())
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
            order.setPaymentStatus(PaymentStatus.PAID);
            order.setRazorpayPaymentId(req.getRazorpayPaymentId());
            orderRepository.save(order);

            return ResponseEntity.ok(ApiResponse.success("Payment verified successfully", "OK"));
        } catch (Exception e) {
            log.error("Payment verification error: {}", e.getMessage());
            return ResponseEntity.internalServerError().body(ApiResponse.error("Verification error: " + e.getMessage()));
        }
    }
}
