package in.guvi.server.upload.controller;

import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.common.ApiResponse;
import in.guvi.server.common.exception.BusinessException;
import in.guvi.server.common.exception.ForbiddenException;
import in.guvi.server.common.exception.ResourceNotFoundException;
import in.guvi.server.property.domain.Property;
import in.guvi.server.property.domain.PropertyImage;
import in.guvi.server.property.repository.PropertyRepository;
import in.guvi.server.upload.dto.ImageUploadResponse;
import in.guvi.server.upload.service.CloudinaryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/properties/{id}/images")
@RequiredArgsConstructor
public class UploadController {

    private final CloudinaryService cloudinaryService;
    private final PropertyRepository propertyRepository;

    @PostMapping
    @Caching(evict = {
        @CacheEvict(value = "properties", key = "#propertyId"),
        @CacheEvict(value = "approved_properties", allEntries = true)
    })
    public ResponseEntity<ApiResponse<ImageUploadResponse>> uploadImage(
            @PathVariable("id") UUID propertyId,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserPrincipal principal) {

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property", propertyId));

        // Enforce ownership
        if (!property.getOwner().getId().equals(principal.getId()) && !principal.isAdmin()) {
            throw new ForbiddenException("You do not own this property");
        }

        // Limit to 10 images per property
        if (property.getImages().size() >= 10) {
            throw new BusinessException("Property cannot have more than 10 images");
        }

        // Upload to Cloudinary under folder "realnest/properties"
        Map<?, ?> uploadResult = cloudinaryService.uploadImage(file, "realnest/properties");
        String url = cloudinaryService.extractUrl(uploadResult);
        String publicId = cloudinaryService.extractPublicId(uploadResult);

        // Save PropertyImage
        PropertyImage propertyImage = PropertyImage.builder()
                .property(property)
                .url(url)
                .publicId(publicId)
                .sortOrder(property.getImages().size())
                .build();

        property.getImages().add(propertyImage);
        propertyRepository.save(property);

        // Retrieve saved image to get its generated ID
        UUID imageId = propertyImage.getId();

        ImageUploadResponse response = new ImageUploadResponse(imageId, url, publicId);
        log.info("Saved image {} to property {}", imageId, propertyId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Image uploaded successfully", response));
    }

    @DeleteMapping("/{imageId}")
    @Caching(evict = {
        @CacheEvict(value = "properties", key = "#propertyId"),
        @CacheEvict(value = "approved_properties", allEntries = true)
    })
    public ResponseEntity<ApiResponse<Void>> deleteImage(
            @PathVariable("id") UUID propertyId,
            @PathVariable("imageId") UUID imageId,
            @AuthenticationPrincipal UserPrincipal principal) {

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property", propertyId));

        // Enforce ownership
        if (!property.getOwner().getId().equals(principal.getId()) && !principal.isAdmin()) {
            throw new ForbiddenException("You do not own this property");
        }

        // Find the image
        PropertyImage targetImage = property.getImages().stream()
                .filter(img -> img.getId().equals(imageId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Image", imageId));

        // Delete from Cloudinary
        cloudinaryService.deleteImage(targetImage.getPublicId());

        // Remove from property images list (cascades delete to DB due to orphanRemoval)
        property.getImages().remove(targetImage);
        propertyRepository.save(property);

        log.info("Deleted image {} from property {}", imageId, propertyId);
        return ResponseEntity.ok(ApiResponse.success("Image deleted successfully", null));
    }
}
