package in.guvi.server.property.repository;

import in.guvi.server.auth.domain.User;
import in.guvi.server.property.domain.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;
import java.util.UUID;

public interface PropertyRepository extends JpaRepository<Property, UUID>,
        JpaSpecificationExecutor<Property> {

    Page<Property> findByOwner(User owner, Pageable pageable);

    Optional<Property> findByIdAndOwner(UUID id, User owner);
}
