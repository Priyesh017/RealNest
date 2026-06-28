package in.guvi.server.property.controller;

import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.common.ApiResponse;
import in.guvi.server.common.PageResponse;
import in.guvi.server.property.dto.PropertySummaryResponse;
import in.guvi.server.property.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MyPropertyController {

    private final PropertyService propertyService;

    @GetMapping("/properties")
    public ResponseEntity<ApiResponse<PageResponse<PropertySummaryResponse>>> getMyProperties(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("ASC")
                ? Sort.by(sortBy).ascending()
                : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        PageResponse<PropertySummaryResponse> response =
                propertyService.getMyProperties(principal.getId(), pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
