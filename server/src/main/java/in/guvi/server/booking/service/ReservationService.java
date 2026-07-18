package in.guvi.server.booking.service;

import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.booking.domain.BookingOrder;
import in.guvi.server.booking.domain.CartItem;
import in.guvi.server.booking.domain.Reservation;
import in.guvi.server.booking.dto.BookingOrderResponse;
import in.guvi.server.booking.dto.CartRequest;
import in.guvi.server.booking.dto.ReservationResponse;
import in.guvi.server.booking.repository.BookingOrderRepository;
import in.guvi.server.booking.repository.CartItemRepository;
import in.guvi.server.booking.repository.ReservationRepository;
import in.guvi.server.common.exception.BusinessException;
import in.guvi.server.common.exception.ResourceNotFoundException;
import in.guvi.server.property.domain.Property;
import in.guvi.server.property.domain.PropertyStatus;
import in.guvi.server.property.repository.PropertyRepository;
import in.guvi.server.property.service.PropertyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReservationService {

    private final CartItemRepository cartItemRepository;
    private final BookingOrderRepository bookingOrderRepository;
    private final ReservationRepository reservationRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final PropertyService propertyService;

    @Transactional
    public BookingOrderResponse checkoutCart(UUID customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", customerId));

        List<CartItem> cartItems = cartItemRepository.findByCustomerOrderByCreatedAtDesc(customer);
        if (cartItems.isEmpty()) {
            throw new BusinessException("Your booking cart is empty.");
        }

        // Create booking order
        BookingOrder order = BookingOrder.builder()
                .customer(customer)
                .status("PENDING")
                .build();
        order = bookingOrderRepository.save(order);

        List<Reservation> reservations = new ArrayList<>();
        for (CartItem item : cartItems) {
            Property property = item.getProperty();
            User seller = property.getOwner();

            if (reservationRepository.existsOverlappingApprovedReservation(property.getId(), item.getStartDate(), item.getEndDate(), null)) {
                throw new BusinessException("Property '" + property.getTitle() + "' is already booked for the selected dates. Please remove it from your cart or change the dates.");
            }

            Reservation reservation = Reservation.builder()
                    .order(order)
                    .property(property)
                    .customer(customer)
                    .seller(seller)
                    .startDate(item.getStartDate())
                    .endDate(item.getEndDate())
                    .status("PENDING")
                    .build();

            reservations.add(reservation);
        }

        reservationRepository.saveAll(reservations);
        order.setReservations(reservations);

        // Clear cart
        cartItemRepository.deleteByCustomer(customer);
        log.info("Checked out cart for customer {}, created order {} with {} reservations", customerId, order.getId(), reservations.size());

        return toOrderResponse(order);
    }

    @Transactional
    public BookingOrderResponse directReserve(CartRequest request, UUID customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", customerId));
        Property property = propertyRepository.findById(request.propertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property", request.propertyId()));

        if (property.getStatus() != PropertyStatus.APPROVED) {
            throw new BusinessException("Only approved listings can be reserved.");
        }

        if (request.startDate().isAfter(request.endDate())) {
            throw new BusinessException("Reservation start date must be before or equal to end date.");
        }

        if (request.startDate().isBefore(LocalDate.now())) {
            throw new BusinessException("Reservation dates cannot be in the past.");
        }

        if (reservationRepository.existsOverlappingApprovedReservation(property.getId(), request.startDate(), request.endDate(), null)) {
            throw new BusinessException("Property is already booked for these dates.");
        }

        // Create a single-item booking order
        BookingOrder order = BookingOrder.builder()
                .customer(customer)
                .status("PENDING")
                .build();
        order = bookingOrderRepository.save(order);

        Reservation reservation = Reservation.builder()
                .order(order)
                .property(property)
                .customer(customer)
                .seller(property.getOwner())
                .startDate(request.startDate())
                .endDate(request.endDate())
                .status("PENDING")
                .build();

        reservation = reservationRepository.save(reservation);
        
        List<Reservation> reservations = new ArrayList<>();
        reservations.add(reservation);
        order.setReservations(reservations);

        log.info("Directly reserved property {} for customer {}, order {}", property.getId(), customerId, order.getId());
        return toOrderResponse(order);
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getCustomerReservations(UUID customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", customerId));
        return reservationRepository.findByCustomerOrderByCreatedAtDesc(customer).stream()
                .map(this::toReservationResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getSellerReservations(UUID sellerId) {
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", sellerId));
        return reservationRepository.findBySellerOrderByCreatedAtDesc(seller).stream()
                .map(this::toReservationResponse)
                .toList();
    }

    @Transactional
    public ReservationResponse approveReservation(UUID reservationId, UUID sellerId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation", reservationId));

        if (!reservation.getSeller().getId().equals(sellerId)) {
            throw new BusinessException("You do not own the property for this reservation.");
        }

        if (reservationRepository.existsOverlappingApprovedReservation(
                reservation.getProperty().getId(), 
                reservation.getStartDate(), 
                reservation.getEndDate(), 
                reservation.getId())) {
            throw new BusinessException("Cannot approve: An approved reservation already exists for these dates.");
        }

        reservation.setStatus("APPROVED");
        reservation = reservationRepository.save(reservation);

        // Check if all reservations in the booking order are approved/rejected to complete the order
        BookingOrder order = reservation.getOrder();
        if (order != null) {
            boolean allProcessed = order.getReservations().stream()
                    .allMatch(r -> !"PENDING".equals(r.getStatus()));
            if (allProcessed) {
                order.setStatus("COMPLETED");
                bookingOrderRepository.save(order);
            }
        }

        log.info("Seller {} approved reservation {}", sellerId, reservationId);
        return toReservationResponse(reservation);
    }

    @Transactional
    public ReservationResponse rejectReservation(UUID reservationId, UUID sellerId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation", reservationId));

        if (!reservation.getSeller().getId().equals(sellerId)) {
            throw new BusinessException("You do not own the property for this reservation.");
        }

        reservation.setStatus("REJECTED");
        reservation = reservationRepository.save(reservation);

        BookingOrder order = reservation.getOrder();
        if (order != null) {
            boolean allProcessed = order.getReservations().stream()
                    .allMatch(r -> !"PENDING".equals(r.getStatus()));
            if (allProcessed) {
                order.setStatus("COMPLETED");
                bookingOrderRepository.save(order);
            }
        }

        log.info("Seller {} rejected reservation {}", sellerId, reservationId);
        return toReservationResponse(reservation);
    }

    private ReservationResponse toReservationResponse(Reservation res) {
        return new ReservationResponse(
                res.getId(),
                propertyService.toSummary(res.getProperty()),
                new ReservationResponse.CustomerInfo(
                        res.getCustomer().getId(),
                        res.getCustomer().getName(),
                        res.getCustomer().getEmail()
                ),
                res.getStartDate(),
                res.getEndDate(),
                res.getStatus(),
                res.getCreatedAt()
        );
    }

    private BookingOrderResponse toOrderResponse(BookingOrder order) {
        List<ReservationResponse> resDTOs = order.getReservations().stream()
                .map(this::toReservationResponse)
                .toList();
        return new BookingOrderResponse(
                order.getId(),
                order.getStatus(),
                resDTOs,
                order.getCreatedAt()
        );
    }
}
