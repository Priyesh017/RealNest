package in.guvi.server.property.repository;

import in.guvi.server.auth.domain.User;
import in.guvi.server.property.domain.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface PropertyRepository extends JpaRepository<Property, UUID>,
        JpaSpecificationExecutor<Property> {

    /**
     * Fetches a property by ID eagerly loading images and owner
     * in a single query — eliminates N+1 on detail/admin pages.
     */
    @EntityGraph(attributePaths = {"images", "owner"})
    Optional<Property> findWithAssociationsById(UUID id);

    /**
     * Fetches properties by owner with images and owner loaded eagerly.
     * Eliminates N+1 on the customer dashboard listing.
     */
    @EntityGraph(attributePaths = {"images", "owner"})
    Page<Property> findByOwner(User owner, Pageable pageable);

    @EntityGraph(attributePaths = {"images", "owner"})
    Page<Property> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"images", "owner"})
    Page<Property> findAll(org.springframework.data.jpa.domain.Specification<Property> spec, Pageable pageable);

    Optional<Property> findByIdAndOwner(UUID id, User owner);
}
