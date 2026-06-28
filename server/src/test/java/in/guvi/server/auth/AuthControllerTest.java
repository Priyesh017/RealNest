package in.guvi.server.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import in.guvi.server.auth.controller.AuthController;
import in.guvi.server.auth.dto.AuthResponse;
import in.guvi.server.auth.dto.LoginRequest;
import in.guvi.server.auth.dto.RegisterRequest;
import in.guvi.server.auth.filter.JwtAuthenticationFilter;
import in.guvi.server.auth.service.AuthService;
import in.guvi.server.auth.service.CustomUserDetailsService;
import in.guvi.server.auth.service.JwtService;
import in.guvi.server.auth.service.RefreshTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.springframework.context.annotation.Import;
import in.guvi.server.config.SecurityConfig;
import in.guvi.server.config.JacksonConfig;

@WebMvcTest(AuthController.class)
@Import({SecurityConfig.class, JacksonConfig.class})
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void register_success() throws Exception {
        RegisterRequest request = new RegisterRequest("Test User", "test@example.com", "password123", "CUSTOMER");
        AuthResponse authResponse = new AuthResponse(
                "accessToken", "refreshToken",
                new AuthResponse.UserInfo(null, "Test User", "test@example.com", "CUSTOMER", "ACTIVE")
        );

        when(authService.register(any(RegisterRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").value("accessToken"))
                .andExpect(jsonPath("$.data.user.name").value("Test User"));
    }

    @Test
    void register_invalidRequest_missingName() throws Exception {
        RegisterRequest request = new RegisterRequest("", "test@example.com", "password123", "CUSTOMER");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error").value("Validation Failed"));
    }

    @Test
    void login_success() throws Exception {
        LoginRequest request = new LoginRequest("test@example.com", "password123");
        AuthResponse authResponse = new AuthResponse(
                "accessToken", "refreshToken",
                new AuthResponse.UserInfo(null, "Test User", "test@example.com", "CUSTOMER", "ACTIVE")
        );

        when(authService.login(any(LoginRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").value("accessToken"));
    }

    @Test
    void login_invalidRequest_badEmail() throws Exception {
        LoginRequest request = new LoginRequest("invalid-email", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error").value("Validation Failed"));
    }
}
