package in.guvi.server.booking;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.booking.domain.Reservation;
import in.guvi.server.booking.repository.BookingOrderRepository;
import in.guvi.server.booking.repository.CartItemRepository;
import in.guvi.server.booking.repository.ReservationRepository;
import in.guvi.server.booking.service.ReservationService;
import in.guvi.server.common.exception.BusinessException;
import in.guvi.server.common.exception.ResourceNotFoundException;
import in.guvi.server.property.domain.Property;
import in.guvi.server.property.domain.PropertyStatus;
import in.guvi.server.property.domain.PropertyType;
import in.guvi.server.property.dto.PropertySummaryResponse;
import in.guvi.server.property.service.PropertyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReservationServiceTest {

    @Mock
    private ReservationRepository reservationRepository;

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private BookingOrderRepository bookingOrderRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PropertyService propertyService;

    @InjectMocks
    private ReservationService reservationService;

    private User seller;
    private User customer;
    private User otherSeller;
    private Property property;
    private Reservation reservation;
    private UUID reservationId;

    @BeforeEach
    void setUp() {
        seller = User.builder()
                .id(UUID.randomUUID())
                .name("Seller Bob")
                .email("seller@example.com")
                .role(Role.SELLER)
                .build();

        otherSeller = User.builder()
                .id(UUID.randomUUID())
                .name("Other Seller")
                .email("other@example.com")
                .role(Role.SELLER)
                .build();

        customer = User.builder()
                .id(UUID.randomUUID())
                .name("Customer Alice")
                .email("customer@example.com")
                .role(Role.CUSTOMER)
                .build();

        property = Property.builder()
                .id(UUID.randomUUID())
                .title("Cozy Flat")
                .price(BigDecimal.valueOf(5000000))
                .type(PropertyType.SALE)
                .status(PropertyStatus.APPROVED)
                .owner(seller)
                .build();

        reservationId = UUID.randomUUID();
        reservation = Reservation.builder()
                .id(reservationId)
                .property(property)
                .customer(customer)
                .seller(seller)
                .startDate(LocalDate.now())
                .endDate(LocalDate.now().plusDays(14))
                .status("PENDING")
                .build();
    }

    private PropertySummaryResponse createSummaryResponse() {
        return new PropertySummaryResponse(
                property.getId(),
                property.getTitle(),
                property.getPrice(),
                property.getType().name(),
                property.getStatus().name(),
                property.getLocation(),
                null,
                property.getDateListed(),
                null,
                null,
                null
        );
    }

    @Test
    void getCustomerReservations_Success() {
        when(userRepository.findById(customer.getId())).thenReturn(Optional.of(customer));
        when(reservationRepository.findByCustomerOrderByCreatedAtDesc(customer))
                .thenReturn(List.of(reservation));
        when(propertyService.toSummary(property)).thenReturn(createSummaryResponse());

        var results = reservationService.getCustomerReservations(customer.getId());

        assertEquals(1, results.size());
        assertEquals(reservationId, results.get(0).id());
    }

    @Test
    void getSellerReservations_Success() {
        when(userRepository.findById(seller.getId())).thenReturn(Optional.of(seller));
        when(reservationRepository.findBySellerOrderByCreatedAtDesc(seller))
                .thenReturn(List.of(reservation));
        when(propertyService.toSummary(property)).thenReturn(createSummaryResponse());

        var results = reservationService.getSellerReservations(seller.getId());

        assertEquals(1, results.size());
        assertEquals(reservationId, results.get(0).id());
    }

    @Test
    void approveReservation_Success() {
        when(reservationRepository.findById(reservationId)).thenReturn(Optional.of(reservation));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));
        when(propertyService.toSummary(property)).thenReturn(createSummaryResponse());

        var response = reservationService.approveReservation(reservationId, seller.getId());

        assertEquals("APPROVED", response.status());
        verify(reservationRepository, times(1)).save(reservation);
    }

    @Test
    void approveReservation_ForbiddenWhenNotOwner() {
        when(reservationRepository.findById(reservationId)).thenReturn(Optional.of(reservation));

        assertThrows(BusinessException.class, () ->
                reservationService.approveReservation(reservationId, otherSeller.getId())
        );
    }

    @Test
    void rejectReservation_Success() {
        when(reservationRepository.findById(reservationId)).thenReturn(Optional.of(reservation));
        when(reservationRepository.save(any(Reservation.class))).thenAnswer(inv -> inv.getArgument(0));
        when(propertyService.toSummary(property)).thenReturn(createSummaryResponse());

        var response = reservationService.rejectReservation(reservationId, seller.getId());

        assertEquals("REJECTED", response.status());
        verify(reservationRepository, times(1)).save(reservation);
    }

    @Test
    void approveReservation_NotFound() {
        when(reservationRepository.findById(reservationId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
                reservationService.approveReservation(reservationId, seller.getId())
        );
    }
}
