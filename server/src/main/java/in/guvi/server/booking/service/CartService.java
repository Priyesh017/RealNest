package in.guvi.server.booking.service;

import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.booking.domain.CartItem;
import in.guvi.server.booking.dto.CartItemResponse;
import in.guvi.server.booking.dto.CartRequest;
import in.guvi.server.booking.repository.CartItemRepository;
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
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PropertyService propertyService;

    @Transactional(readOnly = true)
    public List<CartItemResponse> getCart(UUID customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", customerId));
        return cartItemRepository.findByCustomerOrderByCreatedAtDesc(customer).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public CartItemResponse addToCart(CartRequest request, UUID customerId) {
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

        // Check if already in cart - if so, update dates
        CartItem cartItem = cartItemRepository.findByCustomerAndProperty(customer, property)
                .map(existing -> {
                    existing.setStartDate(request.startDate());
                    existing.setEndDate(request.endDate());
                    return existing;
                })
                .orElseGet(() -> CartItem.builder()
                        .customer(customer)
                        .property(property)
                        .startDate(request.startDate())
                        .endDate(request.endDate())
                        .build());

        cartItem = cartItemRepository.save(cartItem);
        log.info("Property {} added to cart for customer {}", property.getId(), customerId);
        return toResponse(cartItem);
    }

    @Transactional
    public CartItemResponse updateCartItem(UUID cartItemId, LocalDate startDate, LocalDate endDate, UUID customerId) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", cartItemId));

        if (!cartItem.getCustomer().getId().equals(customerId)) {
            throw new BusinessException("You do not own this cart item.");
        }

        if (startDate.isAfter(endDate)) {
            throw new BusinessException("Reservation start date must be before or equal to end date.");
        }

        if (startDate.isBefore(LocalDate.now())) {
            throw new BusinessException("Reservation dates cannot be in the past.");
        }

        cartItem.setStartDate(startDate);
        cartItem.setEndDate(endDate);
        cartItem = cartItemRepository.save(cartItem);
        return toResponse(cartItem);
    }

    @Transactional
    public void removeFromCart(UUID cartItemId, UUID customerId) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("CartItem", cartItemId));

        if (!cartItem.getCustomer().getId().equals(customerId)) {
            throw new BusinessException("You do not own this cart item.");
        }

        cartItemRepository.delete(cartItem);
        log.info("Removed cart item {} for customer {}", cartItemId, customerId);
    }

    @Transactional
    public void clearCart(UUID customerId) {
        User customer = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", customerId));
        cartItemRepository.deleteByCustomer(customer);
        log.info("Cleared cart for customer {}", customerId);
    }

    private CartItemResponse toResponse(CartItem item) {
        return new CartItemResponse(
                item.getId(),
                propertyService.toSummary(item.getProperty()),
                item.getStartDate(),
                item.getEndDate()
        );
    }
}
