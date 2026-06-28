package in.guvi.server.property.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record PropertySummaryResponse(
        UUID id,
        String title,
        BigDecimal price,
        String type,
        String status,
        String location,
        String primaryImageUrl,
        LocalDate dateListed,
        Integer bedrooms,
        Integer bathrooms,
        BigDecimal area
) implements Serializable {
    private static final long serialVersionUID = 1L;
}
