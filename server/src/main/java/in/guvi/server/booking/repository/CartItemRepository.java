package in.guvi.server.booking.repository;

import in.guvi.server.auth.domain.User;
import in.guvi.server.booking.domain.CartItem;
import in.guvi.server.property.domain.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, UUID> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"property", "property.images", "property.owner"})
    List<CartItem> findByCustomerOrderByCreatedAtDesc(User customer);
    
    Optional<CartItem> findByCustomerAndProperty(User customer, Property property);
    void deleteByCustomer(User customer);
}
