package in.guvi.server.auth.service;

import in.guvi.server.auth.domain.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private static final String REFRESH_PREFIX = "rt:";
    private static final String DENYLIST_PREFIX = "bl:";

    private final StringRedisTemplate redisTemplate;

    @Value("${app.jwt.refresh-token-expiration-ms}")
    private long refreshTokenExpirationMs;

    public String createRefreshToken(User user) {
        String token = UUID.randomUUID().toString();
        String key = REFRESH_PREFIX + token;
        redisTemplate.opsForValue().set(key, user.getId().toString(),
                refreshTokenExpirationMs, TimeUnit.MILLISECONDS);
        return token;
    }

    public Optional<UUID> validateAndRotateRefreshToken(String token) {
        String key = REFRESH_PREFIX + token;
        String userId = redisTemplate.opsForValue().get(key);
        if (userId == null) {
            return Optional.empty();
        }
        redisTemplate.delete(key);
        return Optional.of(UUID.fromString(userId));
    }

    public void denylistAccessToken(String jti, long remainingTtlMs) {
        if (remainingTtlMs > 0) {
            String key = DENYLIST_PREFIX + jti;
            redisTemplate.opsForValue().set(key, "1", remainingTtlMs, TimeUnit.MILLISECONDS);
        }
    }

    public boolean isAccessTokenDenylisted(String jti) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(DENYLIST_PREFIX + jti));
    }

    public void deleteRefreshToken(String token) {
        redisTemplate.delete(REFRESH_PREFIX + token);
    }
}
