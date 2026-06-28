package in.guvi.server;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import java.io.IOException;
import java.util.Map;

public class CloudinaryTest {

    public static void main(String[] args) {
        // 1. Configure Cloudinary inline
        Cloudinary cloudinary = new Cloudinary(ObjectUtils.asMap(
            "cloud_name", "dvt0oqg9p",
            "api_key", "727617433292335",
            "api_secret", "rVzc-ki-vMJnuaGyBfVeDbnVG8U"
        ));

        System.out.println("Configured Cloudinary client.");

        try {
            // 2. Upload an image
            String imageUrl = "https://res.cloudinary.com/demo/image/upload/sample.jpg";
            System.out.println("Uploading sample image from: " + imageUrl);
            
            Map uploadResult = cloudinary.uploader().upload(imageUrl, ObjectUtils.emptyMap());

            String secureUrl = (String) uploadResult.get("secure_url");
            String publicId = (String) uploadResult.get("public_id");

            System.out.println("Secure URL: " + secureUrl);
            System.out.println("Public ID: " + publicId);

            // 3. Get image details
            int width = (Integer) uploadResult.get("width");
            int height = (Integer) uploadResult.get("height");
            String format = (String) uploadResult.get("format");
            int bytes = (Integer) uploadResult.get("bytes");

            System.out.println("Width: " + width + " px");
            System.out.println("Height: " + height + " px");
            System.out.println("Format: " + format);
            System.out.println("File Size: " + bytes + " bytes");

            // 4. Transform the image
            // f_auto: Automatically selects the best image format based on browser support (e.g. WebP/AVIF).
            // q_auto: Automatically optimizes the quality of the image to minimize file size while maintaining visual quality.
            String transformedUrl = cloudinary.url()
                    .transformation(new com.cloudinary.Transformation()
                            .fetchFormat("auto") // f_auto
                            .quality("auto"))     // q_auto
                    .secure(true)
                    .generate(publicId);

            System.out.println("Done! Click link below to see optimized version of the image. Check the size and the format.");
            System.out.println(transformedUrl);

        } catch (IOException e) {
            System.err.println("Cloudinary operation failed: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
