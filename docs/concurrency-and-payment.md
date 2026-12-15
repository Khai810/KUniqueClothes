# Concurrency Control & VNPay Payment Flow

## 1. Preventing Overselling with Pessimistic Locking

In e-commerce checkouts, multiple users may attempt to purchase the last remaining units of the same product size concurrently. Without row-level locking, two transactions can read the same `quantity` and both succeed, causing negative stock (overselling).

### Implementation (`ProductSizeRepository.java`)

```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@QueryHints({ @QueryHint(name = "javax.persistence.lock.timeout", value = "5000") })
@Query("SELECT ps FROM ProductSize ps WHERE ps.product.id = :productId AND ps.size = :size AND ps.quantity >= :quantity AND ps.product.available = true")
Optional<ProductSize> findForUpdate(Long productId, String size, int quantity);
```

- **How it works:** Inside `@Transactional` (`OrderService.createOrder`), MySQL acquires an exclusive `SELECT ... FOR UPDATE` row lock on the target `ProductSize` record.
- **Timeout Guard:** The `5000ms` lock timeout prevents indefinite deadlocks under heavy contention.
- **Verification:** `OrderConcurrencyTest` spawns concurrent checkout threads against limited stock and verifies that only valid quantities are fulfilled without overselling.

---

## 2. VNPay Payment & IPN Verification

1. **Order Creation:** When a customer selects VNPay at checkout (`POST /api/orders`), the order is persisted in pending state and `PaymentService` generates a signed VNPay checkout URL (`HMAC-SHA512`).
2. **Customer Redirect:** The customer completes or cancels payment on VNPay Sandbox and is redirected back to the React route `/payment-return`.
3. **Server-to-Server IPN (`GET /api/payment/vnpay-ipn`):**
   - `VNPayIpnHandler` recalculates the `HMAC-SHA512` hash over sorted query fields (`VnPayConfig.hashAllFields`).
   - Validates `vnp_TxnRef` (order existence) and `vnp_Amount` against the stored order total.
   - Checks `vnp_ResponseCode`:
     - `"00"`: Marks payment/order successful and triggers **Spring Mail** order confirmation (`EmailSenderService`).
     - Non-`"00"`: Cancels the order and restores inventory (`VNPayIpnHandlerTest` covers both success and failed payment cancellation scenarios).
