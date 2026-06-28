package in.guvi.server.property;

import com.fasterxml.jackson.databind.ObjectMapper;
import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.auth.filter.JwtAuthenticationFilter;
import in.guvi.server.auth.service.CustomUserDetailsService;
import in.guvi.server.auth.service.JwtService;
import in.guvi.server.auth.service.RefreshTokenService;
import in.guvi.server.common.PageResponse;
import in.guvi.server.property.controller.PropertyController;
import in.guvi.server.property.domain.PropertyType;
import in.guvi.server.property.dto.PropertyRequest;
import in.guvi.server.property.dto.PropertyResponse;
import in.guvi.server.property.dto.PropertySummaryResponse;
import in.guvi.server.property.service.PropertyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.springframework.context.annotation.Import;
import in.guvi.server.config.SecurityConfig;
import in.guvi.server.config.JacksonConfig;

@WebMvcTest(PropertyController.class)
@Import({SecurityConfig.class, JacksonConfig.class})
class PropertyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());

    @MockitoBean
    private PropertyService propertyService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    @MockitoBean
    private CustomUserDetailsService customUserDetailsService;

    private UserPrincipal testUserPrincipal;
    private UUID userId;

    @BeforeEach
    void setUp() {
        userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .name("Test Customer")
                .email("customer@realnest.in")
                .role(Role.SELLER)
                .build();
        testUserPrincipal = new UserPrincipal(user);
    }

    @Test
    void searchProperties_returnsPaginatedResult() throws Exception {
        PropertySummaryResponse summary = new PropertySummaryResponse(
                UUID.randomUUID(), "Modern Villa", BigDecimal.valueOf(5000000),
                "SALE", "APPROVED", "Chennai", "http://image.url", LocalDate.now(),
                3, 2, BigDecimal.valueOf(1800)
        );
        PageResponse<PropertySummaryResponse> pageResponse = PageResponse.<PropertySummaryResponse>builder()
                .content(List.of(summary))
                .page(0)
                .size(10)
                .totalElements(1)
                .totalPages(1)
                .last(true)
                .build();

        when(propertyService.getApprovedProperties(any(), any(Pageable.class))).thenReturn(pageResponse);

        mockMvc.perform(get("/api/properties")
                        .param("location", "Chennai")
                        .param("page", "0")
                        .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.content[0].title").value("Modern Villa"));
    }

    @Test
    void createProperty_unauthorized_whenNoAuth() throws Exception {
        PropertyRequest request = new PropertyRequest(
                "Modern Apartment", "Luxury description", BigDecimal.valueOf(1500000),
                PropertyType.SALE, "Chennai", "Owner", "owner@example.com", "9999999999",
                null, null, null, null, null, null, null, null, null, null
        );

        mockMvc.perform(post("/api/properties")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf())) // csrf token to bypass csrf check if active, but auth is still needed
                .andExpect(status().isUnauthorized());
    }

    @Test
    void createProperty_success_withAuth() throws Exception {
        PropertyRequest request = new PropertyRequest(
                "Modern Apartment", "Luxury description", BigDecimal.valueOf(1500000),
                PropertyType.SALE, "Chennai", "Owner", "owner@example.com", "9999999999",
                null, null, null, null, null, null, null, null, null, null
        );

        PropertyResponse response = new PropertyResponse(
                UUID.randomUUID(), "Modern Apartment", "Luxury description", BigDecimal.valueOf(1500000),
                "SALE", "PENDING", "Chennai", "Owner", "owner@example.com", "9999999999",
                null, null, null, null, List.of(), null, null, null, null,
                new PropertyResponse.OwnerInfo(userId, "Test Customer"),
                List.of(), LocalDate.now(), null, null
        );

        when(propertyService.createProperty(any(PropertyRequest.class), any(UUID.class))).thenReturn(response);

        mockMvc.perform(post("/api/properties")
                        .with(user(testUserPrincipal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Modern Apartment"))
                .andExpect(jsonPath("$.data.status").value("PENDING"));
    }

    @Test
    void createProperty_badRequest_whenMissingTitle() throws Exception {
        PropertyRequest request = new PropertyRequest(
                "", "Luxury description", BigDecimal.valueOf(1500000),
                PropertyType.SALE, "Chennai", "Owner", "owner@example.com", "9999999999",
                null, null, null, null, null, null, null, null, null, null
        );

        mockMvc.perform(post("/api/properties")
                        .with(user(testUserPrincipal))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request))
                        .with(csrf()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.error").value("Validation Failed"));
    }
}
