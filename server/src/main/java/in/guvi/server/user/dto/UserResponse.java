package in.guvi.server.user.dto;

import java.time.Instant;
import java.util.UUID;

public record UserResponse(
        UUID id,
        String name,
        String email,
        String role,
        String status,
        Instant createdAt
) {
}
