package in.guvi.server.property;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.common.exception.ForbiddenException;
import in.guvi.server.common.exception.ResourceNotFoundException;
import in.guvi.server.property.domain.Property;
import in.guvi.server.property.domain.PropertyImage;
import in.guvi.server.property.domain.PropertyStatus;
import in.guvi.server.property.domain.PropertyType;
import in.guvi.server.property.dto.PropertyRequest;
import in.guvi.server.property.dto.PropertyResponse;
import in.guvi.server.property.repository.PropertyRepository;
import in.guvi.server.property.service.PropertyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PropertyServiceTest {

    @Mock
    private PropertyRepository propertyRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private PropertyService propertyService;

    private User owner;
    private User nonOwner;
    private Property property;
    private UUID propertyId;

    @BeforeEach
    void setUp() {
        UUID ownerId = UUID.randomUUID();
        propertyId = UUID.randomUUID(); // must be assigned before property is built
        owner = User.builder()
                .id(ownerId)
                .name("Owner")
                .email("owner@example.com")
                .role(Role.SELLER)
                .build();

        nonOwner = User.builder()
                .id(UUID.randomUUID())
                .name("Non Owner")
                .email("nonowner@example.com")
                .role(Role.SELLER)
                .build();

        List<PropertyImage> mockImages = new java.util.ArrayList<>();
        for (int i = 0; i < 5; i++) {
            mockImages.add(PropertyImage.builder()
                    .url("http://example.com/img" + i + ".png")
                    .publicId("img" + i)
                    .sortOrder(i)
                    .build());
        }

        property = Property.builder()
                .id(propertyId)
                .title("Modern Apartment")
                .description("Luxury description")
                .price(BigDecimal.valueOf(1500000))
                .type(PropertyType.SALE)
                .status(PropertyStatus.PENDING)
                .location("Chennai")
                .owner(owner)
                .images(mockImages)
                .build();
    }

    @Test
    void createProperty_createsPendingStatus() {
        PropertyRequest request = new PropertyRequest(
                "Modern Apartment", "Luxury description", BigDecimal.valueOf(1500000),
                PropertyType.SALE, "Chennai", "Owner", "owner@example.com", "9999999999",
                null, null, null, null, null, null, null, null, null, null
        );

        when(userRepository.findById(owner.getId())).thenReturn(Optional.of(owner));
        when(propertyRepository.save(any(Property.class))).thenAnswer(invocation -> {
            Property p = invocation.getArgument(0);
            p.setId(propertyId);
            return p;
        });

        PropertyResponse response = propertyService.createProperty(request, owner.getId());

        assertNotNull(response);
        assertEquals(propertyId, response.id());
        assertEquals("PENDING", response.status());
        verify(propertyRepository).save(any(Property.class));
    }

    @Test
    void updateProperty_success_whenOwner() {
        PropertyRequest request = new PropertyRequest(
                "Updated Apartment", "Luxury description", BigDecimal.valueOf(1600000),
                PropertyType.SALE, "Chennai", "Owner", "owner@example.com", "9999999999",
                null, null, null, null, null, null, null, null, null, null
        );

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));
        when(propertyRepository.save(any(Property.class))).thenReturn(property);

        PropertyResponse response = propertyService.updateProperty(propertyId, request, owner.getId());

        assertNotNull(response);
        assertEquals("PENDING", response.status()); // status is reset to pending
        verify(propertyRepository).save(property);
    }

    @Test
    void updateProperty_throwsForbiddenException_whenNotOwner() {
        PropertyRequest request = new PropertyRequest(
                "Updated Apartment", "Luxury description", BigDecimal.valueOf(1600000),
                PropertyType.SALE, "Chennai", "Owner", "owner@example.com", "9999999999",
                null, null, null, null, null, null, null, null, null, null
        );

        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        assertThrows(ForbiddenException.class, () ->
                propertyService.updateProperty(propertyId, request, nonOwner.getId()));
        verify(propertyRepository, never()).save(any(Property.class));
    }

    @Test
    void deleteProperty_success_whenOwner() {
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        assertDoesNotThrow(() -> propertyService.deleteProperty(propertyId, owner.getId()));
        verify(propertyRepository).delete(property);
    }

    @Test
    void deleteProperty_throwsForbiddenException_whenNotOwner() {
        when(propertyRepository.findById(propertyId)).thenReturn(Optional.of(property));

        assertThrows(ForbiddenException.class, () ->
                propertyService.deleteProperty(propertyId, nonOwner.getId()));
        verify(propertyRepository, never()).delete(any(Property.class));
    }

    @Test
    void approveProperty_changesStatusToApproved() {
        // approveProperty now calls findWithAssociationsById (N+1 fix)
        when(propertyRepository.findWithAssociationsById(propertyId)).thenReturn(Optional.of(property));
        when(propertyRepository.save(any(Property.class))).thenReturn(property);

        PropertyResponse response = propertyService.approveProperty(propertyId);

        assertNotNull(response);
        assertEquals("APPROVED", response.status());
        verify(propertyRepository).save(property);
    }

    @Test
    void getPropertyById_throwsNotFound_whenPending() {
        // getPropertyById now calls findWithAssociationsById (N+1 fix)
        when(propertyRepository.findWithAssociationsById(propertyId)).thenReturn(Optional.of(property));

        assertThrows(ResourceNotFoundException.class, () -> propertyService.getPropertyById(propertyId));
    }
}
