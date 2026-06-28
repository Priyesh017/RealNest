package in.guvi.server.property.controller;

import in.guvi.server.common.ApiResponse;
import in.guvi.server.common.PageResponse;
import in.guvi.server.property.dto.PropertyResponse;
import in.guvi.server.property.dto.PropertySummaryResponse;
import in.guvi.server.property.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/admin/properties")
@RequiredArgsConstructor
public class AdminPropertyController {

    private final PropertyService propertyService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<PropertySummaryResponse>>> getAllProperties(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("ASC")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        PageResponse<PropertySummaryResponse> response = propertyService.adminGetAllProperties(pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<PropertyResponse>> approveProperty(@PathVariable UUID id) {
        PropertyResponse response = propertyService.approveProperty(id);
        return ResponseEntity.ok(ApiResponse.success("Property approved", response));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<PropertyResponse>> rejectProperty(@PathVariable UUID id) {
        PropertyResponse response = propertyService.rejectProperty(id);
        return ResponseEntity.ok(ApiResponse.success("Property rejected", response));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProperty(@PathVariable UUID id) {
        propertyService.adminDeleteProperty(id);
        return ResponseEntity.ok(ApiResponse.success("Property deleted", null));
    }
}
