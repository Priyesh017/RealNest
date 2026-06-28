package in.guvi.server.auth.service;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.dto.AuthResponse;
import in.guvi.server.auth.dto.LoginRequest;
import in.guvi.server.auth.dto.RegisterRequest;
import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.common.exception.BusinessException;
import in.guvi.server.common.exception.ResourceNotFoundException;
import in.guvi.server.common.exception.TokenException;
import in.guvi.server.common.exception.UnauthorizedException;
import in.guvi.server.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new BusinessException("Email already in use: " + request.email());
        }
        Role resolvedRole = Role.CUSTOMER;
        if (request.role() != null && ("SELLER".equalsIgnoreCase(request.role().trim()) || "PENDING_SELLER".equalsIgnoreCase(request.role().trim()))) {
            resolvedRole = Role.PENDING_SELLER;
        }

        String initialStatus = "ACTIVE";
        if (resolvedRole == Role.PENDING_SELLER) {
            initialStatus = "PENDING";
        }

        User user = User.builder()
                .name(request.name())
                .email(request.email().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(resolvedRole)
                .status(initialStatus)
                .build();
        user = userRepository.save(user);
        log.info("Registered new user: {}", user.getEmail());
        if (user.getRole() == Role.PENDING_SELLER || "PENDING".equalsIgnoreCase(user.getStatus())) {
            return new AuthResponse(
                    "",
                    "",
                    new AuthResponse.UserInfo(user.getId(), user.getName(), user.getEmail(), user.getRole().name(), user.getStatus())
            );
        }
        return buildAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }
        if ("REJECTED".equalsIgnoreCase(user.getStatus())) {
            throw new UnauthorizedException("Your seller application was declined by the administrator.");
        }
        if (user.getRole() == Role.PENDING_SELLER || "PENDING".equalsIgnoreCase(user.getStatus())) {
            throw new UnauthorizedException("Your seller account is pending admin approval. You cannot login until approved.");
        }
        log.info("User logged in: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse refresh(String refreshToken) {
        UUID userId = refreshTokenService.validateAndRotateRefreshToken(refreshToken)
                .orElseThrow(() -> new TokenException("Invalid or expired refresh token"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        if ("REJECTED".equalsIgnoreCase(user.getStatus()) || user.getRole() == Role.PENDING_SELLER || "PENDING".equalsIgnoreCase(user.getStatus())) {
            throw new UnauthorizedException("Your account is not active or pending approval.");
        }
        log.info("Refreshed tokens for user: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    public void logout(String accessToken, String refreshToken) {
        try {
            String jti = jwtService.extractJti(accessToken);
            long remainingTtl = jwtService.getRemainingTtlMs(accessToken);
            refreshTokenService.denylistAccessToken(jti, remainingTtl);
        } catch (Exception e) {
            log.warn("Could not denylist access token during logout: {}", e.getMessage());
        }
        refreshTokenService.deleteRefreshToken(refreshToken);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        if ("REJECTED".equalsIgnoreCase(user.getStatus()) || user.getRole() == Role.PENDING_SELLER || "PENDING".equalsIgnoreCase(user.getStatus())) {
            throw new UnauthorizedException("Your account is not active or pending approval.");
        }
        return toUserResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = refreshTokenService.createRefreshToken(user);
        return new AuthResponse(
                accessToken,
                refreshToken,
                new AuthResponse.UserInfo(user.getId(), user.getName(), user.getEmail(), user.getRole().name(), user.getStatus())
        );
    }

    public static UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }
}
