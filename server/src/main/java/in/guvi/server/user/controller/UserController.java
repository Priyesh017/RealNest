package in.guvi.server.user.controller;

import in.guvi.server.auth.dto.UserPrincipal;
import in.guvi.server.common.ApiResponse;
import in.guvi.server.user.dto.UserResponse;
import in.guvi.server.user.dto.UserUpdateRequest;
import in.guvi.server.user.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getMe(
            @AuthenticationPrincipal UserPrincipal principal) {
        UserResponse response = userService.getUserById(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> updateMe(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UserUpdateRequest request) {
        UserResponse response = userService.updateUser(principal.getId(), request, principal.getId());
        return ResponseEntity.ok(ApiResponse.success("Profile updated", response));
    }
}
