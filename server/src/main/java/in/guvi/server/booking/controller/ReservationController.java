package in.guvi.server.booking.controller;

import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.booking.dto.BookingOrderResponse;
import in.guvi.server.booking.dto.CartRequest;
import in.guvi.server.booking.dto.ReservationResponse;
import in.guvi.server.booking.service.ReservationService;
import in.guvi.server.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService reservationService;

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<BookingOrderResponse>> checkoutCart(
            @AuthenticationPrincipal UserPrincipal principal) {
        BookingOrderResponse order = reservationService.checkoutCart(principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Booking order created successfully", order));
    }

    @PostMapping("/direct")
    public ResponseEntity<ApiResponse<BookingOrderResponse>> directReserve(
            @Valid @RequestBody CartRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        BookingOrderResponse order = reservationService.directReserve(request, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Direct reservation placed successfully", order));
    }

    @GetMapping("/customer")
    public ResponseEntity<ApiResponse<List<ReservationResponse>>> getCustomerReservations(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<ReservationResponse> reservations = reservationService.getCustomerReservations(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(reservations));
    }

    @GetMapping("/seller")
    public ResponseEntity<ApiResponse<List<ReservationResponse>>> getSellerReservations(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<ReservationResponse> reservations = reservationService.getSellerReservations(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(reservations));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<ReservationResponse>> approveReservation(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReservationResponse res = reservationService.approveReservation(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Reservation approved successfully", res));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<ReservationResponse>> rejectReservation(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReservationResponse res = reservationService.rejectReservation(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Reservation rejected successfully", res));
    }
}
