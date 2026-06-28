package in.guvi.server.auth;

import in.guvi.server.auth.domain.Role;
import in.guvi.server.auth.domain.User;
import in.guvi.server.auth.repository.UserRepository;
import in.guvi.server.booking.domain.BookingOrder;
import in.guvi.server.booking.domain.Reservation;
import in.guvi.server.booking.repository.BookingOrderRepository;
import in.guvi.server.booking.repository.ReservationRepository;
import in.guvi.server.property.domain.Property;
import in.guvi.server.property.domain.PropertyImage;
import in.guvi.server.property.domain.PropertyStatus;
import in.guvi.server.property.domain.PropertyType;
import in.guvi.server.property.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Component
@Order(2)
@RequiredArgsConstructor
public class DatabaseSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final BookingOrderRepository bookingOrderRepository;
    private final ReservationRepository reservationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 1) {
            log.info("Database already seeded with demo data (users count > 1). Skipping seeding.");
            return;
        }

        log.info("Seeding dummy data for RealNest...");

        // 1. Seed Customer
        User customer = User.builder()
                .name("Jane Doe")
                .email("customer@realnest.in")
                .passwordHash(passwordEncoder.encode("Customer@123456"))
                .role(Role.CUSTOMER)
                .build();
        customer = userRepository.save(customer);

        // 2. Seed Seller
        User seller = User.builder()
                .name("John Seller")
                .email("seller@realnest.in")
                .passwordHash(passwordEncoder.encode("Seller@123456"))
                .role(Role.SELLER)
                .build();
        seller = userRepository.save(seller);

        log.info("Demo users created: customer@realnest.in, seller@realnest.in");

        // 3. Seed Properties
        List<Property> properties = new ArrayList<>();

        // Prop 1: Luxury Villa
        Property villa = Property.builder()
                .title("Luxury 4BHK Villa with Private Pool")
                .description("Stunning contemporary villa in a premium gated community. Features a private infinity pool, landscaped garden, modular kitchen, and smart home automation. Located in a quiet, upscale neighborhood close to international schools.")
                .price(new BigDecimal("75000000")) // 7.5 Crores
                .type(PropertyType.SALE)
                .status(PropertyStatus.APPROVED)
                .location("ECR, Chennai")
                .contactName("John Seller")
                .contactEmail("seller@realnest.in")
                .contactPhone("+91 99999 88888")
                .bedrooms(4)
                .bathrooms(5)
                .area(new BigDecimal("4200")) // 4200 sqft
                .furnishingStatus("FULLY_FURNISHED")
                .amenities(List.of("Private Pool", "Gym", "Gated Security", "24/7 Power", "Home Automation", "Garden"))
                .maintenanceFees(new BigDecimal("15000"))
                .taxes(new BigDecimal("75000"))
                .ownershipType("FREEHOLD")
                .virtualTourUrl("https://youtube.com/watch?v=dQw4w9WgXcQ")
                .owner(seller)
                .build();
        
        List<PropertyImage> villaImages = new ArrayList<>();
        String[] villaUrls = {
                "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1502005229762-fc1b2b812ca5?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80"
        };
        for (int i = 0; i < villaUrls.length; i++) {
            villaImages.add(PropertyImage.builder()
                    .property(villa)
                    .url(villaUrls[i])
                    .publicId("seed_villa_" + i)
                    .sortOrder(i)
                    .build());
        }
        villa.setImages(villaImages);
        properties.add(villa);

        // Prop 2: Cozy Apartment for Rent
        Property apt = Property.builder()
                .title("Modern 2BHK Apartment in Koramangala")
                .description("Beautiful, well-lit apartment in the heart of Koramangala. 24x7 security, power backup, covered parking, and walking distance to major cafes and tech parks. Ideal for working professionals.")
                .price(new BigDecimal("45000")) // 45k/month
                .type(PropertyType.RENT)
                .status(PropertyStatus.APPROVED)
                .location("Koramangala, Bangalore")
                .contactName("John Seller")
                .contactEmail("seller@realnest.in")
                .contactPhone("+91 99999 88888")
                .bedrooms(2)
                .bathrooms(2)
                .area(new BigDecimal("1200"))
                .furnishingStatus("SEMI_FURNISHED")
                .amenities(List.of("Elevator", "Power Backup", "Gym", "Covered Parking", "Wi-Fi"))
                .maintenanceFees(new BigDecimal("3500"))
                .taxes(new BigDecimal("12000"))
                .ownershipType("FREEHOLD")
                .virtualTourUrl("")
                .owner(seller)
                .build();

        List<PropertyImage> aptImages = new ArrayList<>();
        String[] aptUrls = {
                "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1200&q=80"
        };
        for (int i = 0; i < aptUrls.length; i++) {
            aptImages.add(PropertyImage.builder()
                    .property(apt)
                    .url(aptUrls[i])
                    .publicId("seed_apt_" + i)
                    .sortOrder(i)
                    .build());
        }
        apt.setImages(aptImages);
        properties.add(apt);

        // Prop 3: Beach House
        Property beach = Property.builder()
                .title("Scenic Oceanfront Beach House")
                .description("Wake up to the sound of waves. Beautiful 3BHK holiday residence situated directly on the beach front. High wooden ceilings, expansive balconies, and beach-facing patio. Excellent rental history.")
                .price(new BigDecimal("32000000")) // 3.2 Crores
                .type(PropertyType.SALE)
                .status(PropertyStatus.APPROVED)
                .location("Auroville Beach, Pondicherry")
                .contactName("John Seller")
                .contactEmail("seller@realnest.in")
                .contactPhone("+91 99999 88888")
                .bedrooms(3)
                .bathrooms(3)
                .area(new BigDecimal("2600"))
                .furnishingStatus("FULLY_FURNISHED")
                .amenities(List.of("Ocean View", "Balcony", "Garden", "BBQ Area", "24/7 Security"))
                .maintenanceFees(new BigDecimal("8000"))
                .taxes(new BigDecimal("30000"))
                .ownershipType("FREEHOLD")
                .virtualTourUrl("")
                .owner(seller)
                .build();

        List<PropertyImage> beachImages = new ArrayList<>();
        String[] beachUrls = {
                "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80"
        };
        for (int i = 0; i < beachUrls.length; i++) {
            beachImages.add(PropertyImage.builder()
                    .property(beach)
                    .url(beachUrls[i])
                    .publicId("seed_beach_" + i)
                    .sortOrder(i)
                    .build());
        }
        beach.setImages(beachImages);
        properties.add(beach);

        // Prop 4: Pending Property
        Property pending = Property.builder()
                .title("Penthouse Suite with Panoramic City Views")
                .description("Exclusive penthouse suite in the commercial hub. High-speed elevators, double-height ceiling, and sprawling terrace. Awaiting approval.")
                .price(new BigDecimal("120000")) // 1.2L/month rent
                .type(PropertyType.RENT)
                .status(PropertyStatus.PENDING)
                .location("Nungambakkam, Chennai")
                .contactName("John Seller")
                .contactEmail("seller@realnest.in")
                .contactPhone("+91 99999 88888")
                .bedrooms(3)
                .bathrooms(4)
                .area(new BigDecimal("3500"))
                .furnishingStatus("UNFURNISHED")
                .amenities(List.of("Clubhouse", "Terrace", "Elevator", "Security", "Pool"))
                .maintenanceFees(new BigDecimal("12000"))
                .taxes(new BigDecimal("45000"))
                .ownershipType("LEASEHOLD")
                .virtualTourUrl("")
                .owner(seller)
                .build();

        List<PropertyImage> pendingImages = new ArrayList<>();
        String[] pendingUrls = {
                "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1545464693-f1798a373343?auto=format&fit=crop&w=1200&q=80",
                "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?auto=format&fit=crop&w=1200&q=80"
        };
        for (int i = 0; i < pendingUrls.length; i++) {
            pendingImages.add(PropertyImage.builder()
                    .property(pending)
                    .url(pendingUrls[i])
                    .publicId("seed_pending_" + i)
                    .sortOrder(i)
                    .build());
        }
        pending.setImages(pendingImages);
        properties.add(pending);

        propertyRepository.saveAll(properties);
        log.info("Seeded 4 properties owned by seller@realnest.in (3 APPROVED, 1 PENDING)");

        // 4. Seed Booking Orders & Reservations
        BookingOrder order = BookingOrder.builder()
                .customer(customer)
                .status("PENDING")
                .build();
        order = bookingOrderRepository.save(order);

        Reservation res1 = Reservation.builder()
                .order(order)
                .property(villa)
                .customer(customer)
                .seller(seller)
                .startDate(LocalDate.now().plusDays(2))
                .endDate(LocalDate.now().plusDays(9))
                .status("PENDING")
                .build();

        Reservation res2 = Reservation.builder()
                .order(order)
                .property(apt)
                .customer(customer)
                .seller(seller)
                .startDate(LocalDate.now().plusDays(5))
                .endDate(LocalDate.now().plusDays(15))
                .status("APPROVED")
                .build();

        reservationRepository.save(res1);
        reservationRepository.save(res2);

        log.info("Seeded sample order with 2 reservations (1 PENDING, 1 APPROVED) from customer to seller.");
        log.info("Database seeding completed successfully!");
    }
}
