package in.guvi.server.booking.dto;

import in.guvi.server.property.dto.PropertySummaryResponse;
import java.time.LocalDate;
import java.util.UUID;

public record CartItemResponse(
    UUID id,
    PropertySummaryResponse property,
    LocalDate startDate,
    LocalDate endDate
) {}
