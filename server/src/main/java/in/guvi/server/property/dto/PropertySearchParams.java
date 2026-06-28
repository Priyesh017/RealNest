package in.guvi.server.property.dto;

import in.guvi.server.property.domain.PropertyType;

import java.io.Serializable;
import java.math.BigDecimal;

public record PropertySearchParams(
        String location,
        PropertyType type,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        String keyword
) implements Serializable {
    private static final long serialVersionUID = 1L;
}
