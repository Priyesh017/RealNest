package in.guvi.server.property.repository;

import in.guvi.server.property.domain.Property;
import in.guvi.server.property.domain.PropertyStatus;
import in.guvi.server.property.domain.PropertyType;
import in.guvi.server.property.dto.PropertySearchParams;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

public class PropertySpecification {

    private PropertySpecification() {
    }

    public static Specification<Property> hasStatus(PropertyStatus status) {
        return (root, query, cb) ->
                status == null ? cb.conjunction() : cb.equal(root.get("status"), status);
    }

    public static Specification<Property> hasType(PropertyType type) {
        return (root, query, cb) ->
                type == null ? cb.conjunction() : cb.equal(root.get("type"), type);
    }

    public static Specification<Property> hasLocation(String location) {
        return (root, query, cb) -> {
            if (location == null || location.isBlank()) return cb.conjunction();
            return cb.like(cb.lower(root.get("location")), "%" + location.toLowerCase() + "%");
        };
    }

    public static Specification<Property> hasPriceMin(BigDecimal min) {
        return (root, query, cb) ->
                min == null ? cb.conjunction() : cb.greaterThanOrEqualTo(root.get("price"), min);
    }

    public static Specification<Property> hasPriceMax(BigDecimal max) {
        return (root, query, cb) ->
                max == null ? cb.conjunction() : cb.lessThanOrEqualTo(root.get("price"), max);
    }

    public static Specification<Property> hasKeyword(String keyword) {
        return (root, query, cb) -> {
            if (keyword == null || keyword.isBlank()) return cb.conjunction();
            String pattern = "%" + keyword.toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("title")), pattern),
                    cb.like(cb.lower(root.get("description")), pattern)
            );
        };
    }

    public static Specification<Property> buildSearchSpec(PropertySearchParams params) {
        return (root, query, cb) -> {
            // Ensure distinct results when JPA fetches the images collection via EntityGraph
            if (query != null) {
                query.distinct(true);
            }
            return Specification.where(hasStatus(PropertyStatus.APPROVED))
                    .and(hasType(params.type()))
                    .and(hasLocation(params.location()))
                    .and(hasPriceMin(params.minPrice()))
                    .and(hasPriceMax(params.maxPrice()))
                    .and(hasKeyword(params.keyword()))
                    .toPredicate(root, query, cb);
        };
    }
}
