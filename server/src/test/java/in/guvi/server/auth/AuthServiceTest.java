package in.guvi.server.auth;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.dto.AuthResponse;
import in.guvi.server.auth.dto.LoginRequest;
import in.guvi.server.auth.dto.RegisterRequest;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.auth.service.AuthService;
import in.guvi.server.auth.service.JwtService;
import in.guvi.server.auth.service.RefreshTokenService;
import in.guvi.server.common.exception.BusinessException;
import in.guvi.server.common.exception.TokenException;
import in.guvi.server.common.exception.UnauthorizedException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private RefreshTokenService refreshTokenService;

    @InjectMocks
    private AuthService authService;

    private User testUser;
    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        testUser = User.builder()
                .id(userId)
                .name("Test User")
                .email("test@example.com")
                .passwordHash("hashedPassword")
                .role(Role.CUSTOMER)
                .build();
    }

    @Test
    void register_success() {
        RegisterRequest request = new RegisterRequest("Test User", "test@example.com", "password123", "CUSTOMER");
        when(userRepository.existsByEmailIgnoreCase(request.email())).thenReturn(false);
        when(passwordEncoder.encode(request.password())).thenReturn("hashedPassword");
        when(userRepository.save(any(User.class))).thenReturn(testUser);
        when(jwtService.generateAccessToken(any(User.class))).thenReturn("accessToken");
        when(refreshTokenService.createRefreshToken(any(User.class))).thenReturn("refreshToken");

        AuthResponse response = authService.register(request);

        assertNotNull(response);
        assertEquals("accessToken", response.accessToken());
        assertEquals("refreshToken", response.refreshToken());
        assertEquals(userId, response.user().id());
        assertEquals("Test User", response.user().name());
        assertEquals("CUSTOMER", response.user().role());

        verify(userRepository).save(any(User.class));
    }

    @Test
    void register_emailAlreadyExists() {
        RegisterRequest request = new RegisterRequest("Test User", "test@example.com", "password123", "CUSTOMER");
        when(userRepository.existsByEmailIgnoreCase(request.email())).thenReturn(true);

        assertThrows(BusinessException.class, () -> authService.register(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void login_success() {
        LoginRequest request = new LoginRequest("test@example.com", "password123");
        when(userRepository.findByEmailIgnoreCase(request.email())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(request.password(), testUser.getPasswordHash())).thenReturn(true);
        when(jwtService.generateAccessToken(testUser)).thenReturn("accessToken");
        when(refreshTokenService.createRefreshToken(testUser)).thenReturn("refreshToken");

        AuthResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("accessToken", response.accessToken());
        assertEquals("refreshToken", response.refreshToken());
    }

    @Test
    void login_badPassword() {
        LoginRequest request = new LoginRequest("test@example.com", "wrongpassword");
        when(userRepository.findByEmailIgnoreCase(request.email())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(request.password(), testUser.getPasswordHash())).thenReturn(false);

        assertThrows(UnauthorizedException.class, () -> authService.login(request));
    }

    @Test
    void refresh_success() {
        String token = "validRefreshToken";
        when(refreshTokenService.validateAndRotateRefreshToken(token)).thenReturn(Optional.of(userId));
        when(userRepository.findById(userId)).thenReturn(Optional.of(testUser));
        when(jwtService.generateAccessToken(testUser)).thenReturn("newAccessToken");
        when(refreshTokenService.createRefreshToken(testUser)).thenReturn("newRefreshToken");

        AuthResponse response = authService.refresh(token);

        assertNotNull(response);
        assertEquals("newAccessToken", response.accessToken());
        assertEquals("newRefreshToken", response.refreshToken());
    }

    @Test
    void refresh_invalidToken() {
        String token = "invalidRefreshToken";
        when(refreshTokenService.validateAndRotateRefreshToken(token)).thenReturn(Optional.empty());

        assertThrows(TokenException.class, () -> authService.refresh(token));
    }
}
