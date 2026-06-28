package in.guvi.server.property.service;

import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.common.PageResponse;
import in.guvi.server.common.exception.BusinessException;
import in.guvi.server.common.exception.ForbiddenException;
import in.guvi.server.common.exception.ResourceNotFoundException;
import in.guvi.server.property.domain.Property;
import in.guvi.server.property.domain.PropertyImage;
import in.guvi.server.property.domain.PropertyStatus;
import in.guvi.server.property.dto.*;
import in.guvi.server.property.repository.PropertyRepository;
import in.guvi.server.property.repository.PropertySpecification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    // ── Public ──────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    @Cacheable(value = "approved_properties", key = "{#params, #pageable}")
    public PageResponse<PropertySummaryResponse> getApprovedProperties(
            PropertySearchParams params, Pageable pageable) {
        Specification<Property> spec = PropertySpecification.buildSearchSpec(params);
        Page<PropertySummaryResponse> page = propertyRepository.findAll(spec, pageable)
                .map(this::toSummary);
        return PageResponse.from(page);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "properties", key = "#id")
    public PropertyResponse getPropertyById(UUID id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        if (property.getStatus() != PropertyStatus.APPROVED) {
            throw new ResourceNotFoundException("Property", id);
        }
        return toResponse(property);
    }

    // ── Customer ────────────────────────────────────────────────────────────

    private static final List<String> DUMMY_IMAGE_URLS = List.of(
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1200&q=80"
    );

    @Transactional
    @CacheEvict(value = "approved_properties", allEntries = true)
    public PropertyResponse createProperty(PropertyRequest request, UUID ownerId) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", ownerId));
        
        // Enforce Approved Seller or Admin role
        if (owner.getRole() == in.guvi.server.auth.domain.Role.CUSTOMER || owner.getRole() == in.guvi.server.auth.domain.Role.PENDING_SELLER) {
            throw new ForbiddenException("Your seller registration is pending admin approval. You cannot list properties until approved.");
        }

        Property property = Property.builder()
                .title(request.title())
                .description(request.description())
                .price(request.price())
                .type(request.type())
                .status(PropertyStatus.PENDING)
                .location(request.location())
                .contactName(request.contactName())
                .contactEmail(request.contactEmail())
                .contactPhone(request.contactPhone())
                .bedrooms(request.bedrooms())
                .bathrooms(request.bathrooms())
                .area(request.area())
                .furnishingStatus(request.furnishingStatus())
                .amenities(request.amenities() != null ? new java.util.ArrayList<>(request.amenities()) : new java.util.ArrayList<>())
                .maintenanceFees(request.maintenanceFees())
                .taxes(request.taxes())
                .ownershipType(request.ownershipType())
                .virtualTourUrl(request.virtualTourUrl())
                .owner(owner)
                .build();
        property = propertyRepository.save(property);

        // Check auto-generation of dummy images
        if (request.autoGenerateDummyImages() != null && request.autoGenerateDummyImages()) {
            java.util.List<PropertyImage> images = new java.util.ArrayList<>();
            for (int i = 0; i < DUMMY_IMAGE_URLS.size(); i++) {
                images.add(PropertyImage.builder()
                        .property(property)
                        .url(DUMMY_IMAGE_URLS.get(i))
                        .publicId("dummy_" + java.util.UUID.randomUUID())
                        .sortOrder(i)
                        .build());
            }
            property.setImages(images);
            property = propertyRepository.save(property);
        }

        log.info("Created property '{}' by user {}", property.getTitle(), ownerId);
        return toResponse(property);
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = "properties", key = "#id"),
        @CacheEvict(value = "approved_properties", allEntries = true)
    })
    public PropertyResponse updateProperty(UUID id, PropertyRequest request, UUID requesterId) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        if (!property.getOwner().getId().equals(requesterId)) {
            throw new ForbiddenException("You do not own this property");
        }
        property.setTitle(request.title());
        property.setDescription(request.description());
        property.setPrice(request.price());
        property.setType(request.type());
        property.setLocation(request.location());
        property.setContactName(request.contactName());
        property.setContactEmail(request.contactEmail());
        property.setContactPhone(request.contactPhone());
        
        // Update new fields
        property.setBedrooms(request.bedrooms());
        property.setBathrooms(request.bathrooms());
        property.setArea(request.area());
        property.setFurnishingStatus(request.furnishingStatus());
        if (property.getAmenities() != null) {
            property.getAmenities().clear();
            if (request.amenities() != null) {
                property.getAmenities().addAll(request.amenities());
            }
        } else {
            property.setAmenities(request.amenities() != null ? new java.util.ArrayList<>(request.amenities()) : new java.util.ArrayList<>());
        }
        property.setMaintenanceFees(request.maintenanceFees());
        property.setTaxes(request.taxes());
        property.setOwnershipType(request.ownershipType());
        property.setVirtualTourUrl(request.virtualTourUrl());

        // Reset to PENDING on update for re-approval
        property.setStatus(PropertyStatus.PENDING);
        property = propertyRepository.save(property);
        log.info("Updated property '{}' by user {}", property.getId(), requesterId);
        return toResponse(property);
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = "properties", key = "#id"),
        @CacheEvict(value = "approved_properties", allEntries = true)
    })
    public void deleteProperty(UUID id, UUID requesterId) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        if (!property.getOwner().getId().equals(requesterId)) {
            throw new ForbiddenException("You do not own this property");
        }
        propertyRepository.delete(property);
        log.info("Deleted property {} by user {}", id, requesterId);
    }

    @Transactional(readOnly = true)
    public PageResponse<PropertySummaryResponse> getMyProperties(UUID ownerId, Pageable pageable) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", ownerId));
        Page<PropertySummaryResponse> page = propertyRepository.findByOwner(owner, pageable)
                .map(this::toSummary);
        return PageResponse.from(page);
    }

    // ── Admin ────────────────────────────────────────────────────────────────

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = "properties", key = "#id"),
        @CacheEvict(value = "approved_properties", allEntries = true)
    })
    public PropertyResponse approveProperty(UUID id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        
        // Enforce 5 images minimum
        if (property.getImages().size() < 5) {
            throw new BusinessException("Property must have at least 5 images to be approved.");
        }

        property.setStatus(PropertyStatus.APPROVED);
        property = propertyRepository.save(property);
        log.info("Approved property {}", id);
        return toResponse(property);
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = "properties", key = "#id"),
        @CacheEvict(value = "approved_properties", allEntries = true)
    })
    public PropertyResponse rejectProperty(UUID id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        property.setStatus(PropertyStatus.REJECTED);
        property = propertyRepository.save(property);
        log.info("Rejected property {}", id);
        return toResponse(property);
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = "properties", key = "#id"),
        @CacheEvict(value = "approved_properties", allEntries = true)
    })
    public void adminDeleteProperty(UUID id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", id));
        propertyRepository.delete(property);
        log.info("Admin deleted property {}", id);
    }

    @Transactional(readOnly = true)
    public PageResponse<PropertySummaryResponse> adminGetAllProperties(Pageable pageable) {
        Page<PropertySummaryResponse> page = propertyRepository.findAll(pageable)
                .map(this::toSummary);
        return PageResponse.from(page);
    }

    // ── Mappers ───────────────────────────────────────────────────────────────

    public PropertyResponse toResponse(Property p) {
        List<PropertyResponse.ImageInfo> images = p.getImages().stream()
                .map(img -> new PropertyResponse.ImageInfo(
                        img.getId(), img.getUrl(), img.getPublicId(), img.getSortOrder()))
                .toList();
        return new PropertyResponse(
                p.getId(),
                p.getTitle(),
                p.getDescription(),
                p.getPrice(),
                p.getType().name(),
                p.getStatus().name(),
                p.getLocation(),
                p.getContactName(),
                p.getContactEmail(),
                p.getContactPhone(),
                p.getBedrooms(),
                p.getBathrooms(),
                p.getArea(),
                p.getFurnishingStatus(),
                p.getAmenities() != null ? List.copyOf(p.getAmenities()) : List.of(),
                p.getMaintenanceFees(),
                p.getTaxes(),
                p.getOwnershipType(),
                p.getVirtualTourUrl(),
                new PropertyResponse.OwnerInfo(p.getOwner().getId(), p.getOwner().getName()),
                images,
                p.getDateListed(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    public PropertySummaryResponse toSummary(Property p) {
        String primaryImageUrl = p.getImages().isEmpty() ? null : p.getImages().get(0).getUrl();
        return new PropertySummaryResponse(
                p.getId(),
                p.getTitle(),
                p.getPrice(),
                p.getType().name(),
                p.getStatus().name(),
                p.getLocation(),
                primaryImageUrl,
                p.getDateListed(),
                p.getBedrooms(),
                p.getBathrooms(),
                p.getArea()
        );
    }
}
