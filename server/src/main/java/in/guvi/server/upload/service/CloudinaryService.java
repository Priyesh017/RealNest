package in.guvi.server.upload.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import in.guvi.server.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private static final List<String> ALLOWED_CONTENT_TYPES =
            List.of("image/jpeg", "image/png", "image/webp");
    private static final long MAX_SIZE_BYTES = 10L * 1024 * 1024; // 10 MB

    private final Cloudinary cloudinary;

    public Map<?, ?> uploadImage(MultipartFile file, String folder) {
        validateFile(file);
        try {
            Map<String, Object> options = ObjectUtils.asMap(
                    "folder", folder,
                    "resource_type", "image"
            );
            Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), options);
            log.info("Uploaded image to Cloudinary folder: {}", folder);
            return result;
        } catch (IOException e) {
            throw new BusinessException("Failed to upload image: " + e.getMessage());
        }
    }

    public void deleteImage(String publicId) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            log.info("Deleted image from Cloudinary: {}", publicId);
        } catch (IOException e) {
            log.error("Failed to delete image from Cloudinary: {}", publicId, e);
            throw new BusinessException("Failed to delete image: " + e.getMessage());
        }
    }

    public String extractUrl(Map<?, ?> result) {
        return result.get("secure_url").toString();
    }

    public String extractPublicId(Map<?, ?> result) {
        return result.get("public_id").toString();
    }

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("File is empty or missing");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BusinessException("Invalid file type. Allowed: JPEG, PNG, WebP");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new BusinessException("File size exceeds the 10MB limit");
        }
    }
}
