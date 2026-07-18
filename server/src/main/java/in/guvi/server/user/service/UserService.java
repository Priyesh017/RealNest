package in.guvi.server.user.service;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.common.PageResponse;
import in.guvi.server.common.exception.BusinessException;
import in.guvi.server.common.exception.ForbiddenException;
import in.guvi.server.common.exception.ResourceNotFoundException;
import in.guvi.server.user.dto.UserResponse;
import in.guvi.server.user.dto.UserUpdateRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public UserResponse getUserById(UUID id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        return toResponse(user);
    }

    @Transactional
    public UserResponse updateUser(UUID id, UserUpdateRequest request, UUID requesterId) {
        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new ResourceNotFoundException("User", requesterId));
        boolean isAdmin = "ADMIN".equals(requester.getRole().name());

        if (!id.equals(requesterId) && !isAdmin) {
            throw new ForbiddenException("You can only update your own profile");
        }

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
                
        if (StringUtils.hasText(request.name())) {
            user.setName(request.name());
        }
        
        if (StringUtils.hasText(request.email())) {
            String newEmail = request.email().toLowerCase();
            if (!newEmail.equals(user.getEmail()) && userRepository.existsByEmailIgnoreCase(newEmail)) {
                throw new BusinessException("Email already in use: " + newEmail);
            }
            user.setEmail(newEmail);
        }
        
        // Critical Security Patch: Only ADMINs can modify roles or statuses
        boolean modifyingRole = StringUtils.hasText(request.role());
        boolean modifyingStatus = StringUtils.hasText(request.status());
        
        if ((modifyingRole || modifyingStatus) && !isAdmin) {
            throw new ForbiddenException("You do not have permission to modify roles or account status");
        }

        if (modifyingRole) {
            try {
                user.setRole(Role.valueOf(request.role().trim().toUpperCase()));
            } catch (IllegalArgumentException e) {
                throw new BusinessException("Invalid role: " + request.role());
            }
        }
        
        if (modifyingStatus) {
            user.setStatus(request.status().trim().toUpperCase());
        } else if (modifyingRole) {
            if ("SELLER".equalsIgnoreCase(request.role().trim())) {
                user.setStatus("APPROVED");
            } else if ("PENDING_SELLER".equalsIgnoreCase(request.role().trim())) {
                user.setStatus("PENDING");
            } else if ("CUSTOMER".equalsIgnoreCase(request.role().trim())) {
                user.setStatus("ACTIVE");
            }
        }
        
        user = userRepository.save(user);
        log.info("Updated user: {}", user.getEmail());
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> getAllUsers(Pageable pageable) {
        Page<UserResponse> page = userRepository.findAll(pageable).map(this::toResponse);
        return PageResponse.from(page);
    }

    @Transactional
    public void deleteUser(UUID id, UUID requesterId) {
        if (id.equals(requesterId)) {
            throw new BusinessException("You cannot delete your own account");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        userRepository.delete(user);
        log.info("Deleted user: {}", user.getEmail());
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(),
                user.getRole().name(), user.getStatus(), user.getCreatedAt());
    }
}
