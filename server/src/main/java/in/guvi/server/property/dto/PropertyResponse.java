package in.guvi.server.property.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record PropertyResponse(
        UUID id,
        String title,
        String description,
        BigDecimal price,
        String type,
        String status,
        String location,
        String contactName,
        String contactEmail,
        String contactPhone,
        Integer bedrooms,
        Integer bathrooms,
        BigDecimal area,
        String furnishingStatus,
        List<String> amenities,
        BigDecimal maintenanceFees,
        BigDecimal taxes,
        String ownershipType,
        String virtualTourUrl,
        OwnerInfo owner,
        List<ImageInfo> images,
        LocalDate dateListed,
        Instant createdAt,
        Instant updatedAt
) implements Serializable {
    private static final long serialVersionUID = 1L;

    public record OwnerInfo(UUID id, String name) implements Serializable {
        private static final long serialVersionUID = 1L;
    }
    public record ImageInfo(UUID id, String url, String publicId, int sortOrder) implements Serializable {
        private static final long serialVersionUID = 1L;
    }
}
