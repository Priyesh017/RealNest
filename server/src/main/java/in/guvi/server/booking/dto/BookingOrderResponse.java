package in.guvi.server.booking.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record BookingOrderResponse(
    UUID id,
    String status,
    List<ReservationResponse> reservations,
    Instant createdAt
) {}
