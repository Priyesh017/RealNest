package in.guvi.server.booking.dto;

import in.guvi.server.property.dto.PropertySummaryResponse;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record ReservationResponse(
    UUID id,
    PropertySummaryResponse property,
    CustomerInfo customer,
    LocalDate startDate,
    LocalDate endDate,
    String status,
    Instant createdAt
) {
    public record CustomerInfo(UUID id, String name, String email) {}
}
