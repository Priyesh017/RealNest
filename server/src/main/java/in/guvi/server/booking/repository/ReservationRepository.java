package in.guvi.server.booking.repository;

import in.guvi.server.auth.domain.User;
import in.guvi.server.booking.domain.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, UUID> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"property", "property.images", "customer", "seller"})
    List<Reservation> findByCustomerOrderByCreatedAtDesc(User customer);
    
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"property", "property.images", "customer", "seller"})
    List<Reservation> findBySellerOrderByCreatedAtDesc(User seller);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(r) > 0 FROM Reservation r WHERE r.property.id = :propertyId " +
            "AND r.status = 'APPROVED' " +
            "AND r.startDate <= :endDate AND r.endDate >= :startDate " +
            "AND (:excludeId IS NULL OR r.id != :excludeId)")
    boolean existsOverlappingApprovedReservation(
            @org.springframework.data.repository.query.Param("propertyId") UUID propertyId,
            @org.springframework.data.repository.query.Param("startDate") java.time.LocalDate startDate,
            @org.springframework.data.repository.query.Param("endDate") java.time.LocalDate endDate,
            @org.springframework.data.repository.query.Param("excludeId") UUID excludeId);
}
