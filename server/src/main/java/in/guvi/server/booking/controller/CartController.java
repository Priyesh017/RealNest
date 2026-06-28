package in.guvi.server.booking.controller;

import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.booking.dto.CartItemResponse;
import in.guvi.server.booking.dto.CartRequest;
import in.guvi.server.booking.service.CartService;
import in.guvi.server.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CartItemResponse>>> getCart(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<CartItemResponse> cartItems = cartService.getCart(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(cartItems));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CartItemResponse>> addToCart(
            @Valid @RequestBody CartRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        CartItemResponse cartItem = cartService.addToCart(request, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Added to cart successfully", cartItem));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CartItemResponse>> updateCartItem(
            @PathVariable UUID id,
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate,
            @AuthenticationPrincipal UserPrincipal principal) {
        CartItemResponse cartItem = cartService.updateCartItem(id, startDate, endDate, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Cart item updated successfully", cartItem));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> removeFromCart(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        cartService.removeFromCart(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Item removed from cart", null));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart(
            @AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Cart cleared", null));
    }
}
