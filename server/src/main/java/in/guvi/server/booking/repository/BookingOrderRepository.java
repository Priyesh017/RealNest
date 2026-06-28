package in.guvi.server.booking.repository;

import in.guvi.server.auth.domain.User;
import in.guvi.server.booking.domain.BookingOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BookingOrderRepository extends JpaRepository<BookingOrder, UUID> {
    List<BookingOrder> findByCustomerOrderByCreatedAtDesc(User customer);
}
