package in.guvi.server.auth;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Value("${app.admin.name}")
    private String adminName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        userRepository.findByEmailIgnoreCase(adminEmail).ifPresentOrElse(
                admin -> {
                    if ("PLACEHOLDER_REPLACED_AT_STARTUP".equals(admin.getPasswordHash())) {
                        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
                        userRepository.save(admin);
                        log.info("Admin password initialized for: {}", adminEmail);
                    } else {
                        log.debug("Admin user already initialized: {}", adminEmail);
                    }
                },
                () -> {
                    // Admin user doesn't exist — create it
                    User admin = User.builder()
                            .name(adminName)
                            .email(adminEmail.toLowerCase())
                            .passwordHash(passwordEncoder.encode(adminPassword))
                            .role(Role.ADMIN)
                            .build();
                    userRepository.save(admin);
                    log.info("Admin user created: {}", adminEmail);
                }
        );
    }
}
