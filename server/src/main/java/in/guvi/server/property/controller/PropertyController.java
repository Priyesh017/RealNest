package in.guvi.server.property.controller;

import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.common.ApiResponse;
import in.guvi.server.common.PageResponse;
import in.guvi.server.property.domain.PropertyType;
import in.guvi.server.property.dto.*;
import in.guvi.server.property.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.UUID;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<PropertySummaryResponse>>> searchProperties(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) PropertyType type,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "dateListed") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {

        PropertySearchParams params = new PropertySearchParams(location, type, minPrice, maxPrice, keyword);
        Sort sort = sortDir.equalsIgnoreCase("ASC")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        PageResponse<PropertySummaryResponse> response = propertyService.getApprovedProperties(params, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PropertyResponse>> getProperty(@PathVariable UUID id) {
        PropertyResponse response = propertyService.getPropertyById(id);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<PropertyResponse>> createProperty(
            @Valid @RequestBody PropertyRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        PropertyResponse response = propertyService.createProperty(request, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Property submitted for review", response));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PropertyResponse>> updateProperty(
            @PathVariable UUID id,
            @Valid @RequestBody PropertyRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        PropertyResponse response = propertyService.updateProperty(id, request, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Property updated and re-submitted for review", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProperty(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserPrincipal principal) {
        propertyService.deleteProperty(id, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Property deleted", null));
    }
}
