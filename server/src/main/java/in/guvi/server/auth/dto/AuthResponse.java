package in.guvi.server.auth.dto;

import java.util.UUID;

public record AuthResponse(
        String accessToken,
        String refreshToken,
        UserInfo user
) {
    public record UserInfo(
            UUID id,
            String name,
            String email,
            String role,
            String status
    ) {
    }
}
