package in.guvi.server.upload.dto;

import java.util.UUID;

public record ImageUploadResponse(
        UUID imageId,
        String url,
        String publicId
) {
}
