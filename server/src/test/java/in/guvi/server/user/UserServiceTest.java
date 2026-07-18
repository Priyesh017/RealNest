package in.guvi.server.user;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.user.dto.UserUpdateRequest;
import in.guvi.server.user.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    private User pendingSeller;
    private UUID pendingUserId;

    @BeforeEach
    void setUp() {
        pendingUserId = UUID.randomUUID();
        pendingSeller = User.builder()
                .id(pendingUserId)
                .name("Pending Seller Dave")
                .email("dave@example.com")
                .role(Role.PENDING_SELLER)
                .status("PENDING")
                .build();
    }

    @Test
    void approveSellerRegistration_Success() {
        UUID adminId = UUID.randomUUID();
        User admin = User.builder().id(adminId).role(Role.ADMIN).build();
        when(userRepository.findById(adminId)).thenReturn(Optional.of(admin));
        when(userRepository.findById(pendingUserId)).thenReturn(Optional.of(pendingSeller));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserUpdateRequest request = new UserUpdateRequest("Pending Seller Dave", "dave@example.com", "SELLER", "APPROVED");
        var updated = userService.updateUser(pendingUserId, request, adminId);

        assertEquals("SELLER", updated.role());
        assertEquals("APPROVED", updated.status());
        verify(userRepository, times(1)).save(pendingSeller);
    }

    @Test
    void rejectSellerRegistration_Success() {
        UUID adminId = UUID.randomUUID();
        User admin = User.builder().id(adminId).role(Role.ADMIN).build();
        when(userRepository.findById(adminId)).thenReturn(Optional.of(admin));
        when(userRepository.findById(pendingUserId)).thenReturn(Optional.of(pendingSeller));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserUpdateRequest request = new UserUpdateRequest("Pending Seller Dave", "dave@example.com", "CUSTOMER", "REJECTED");
        var updated = userService.updateUser(pendingUserId, request, adminId);

        assertEquals("CUSTOMER", updated.role());
        assertEquals("REJECTED", updated.status());
        verify(userRepository, times(1)).save(pendingSeller);
    }
}
