package in.guvi.server.booking.repository;

import in.guvi.server.auth.domain.User;
import in.guvi.server.booking.domain.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, UUID> {
    List<Reservation> findByCustomerOrderByCreatedAtDesc(User customer);
    List<Reservation> findBySellerOrderByCreatedAtDesc(User seller);
}
