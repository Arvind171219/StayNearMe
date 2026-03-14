package com.staynearme.config;

import com.staynearme.entity.*;
import com.staynearme.repository.RoomImageRepository;
import com.staynearme.repository.RoomRepository;
import com.staynearme.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final RoomImageRepository roomImageRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (roomRepository.count() > 0) {
            return; // Rooms already seeded
        }

        // Resolve or create demo users
        User owner1, owner2, owner3;

        if (userRepository.count() > 0) {
            // Users exist but rooms don't — reuse existing owners or create missing ones
            owner1 = userRepository.findByEmail("rajesh@staynearme.in").orElseGet(() ->
                    userRepository.save(User.builder()
                            .name("Rajesh Kumar").email("rajesh@staynearme.in").phoneNumber("+919800000002")
                            .password(passwordEncoder.encode("owner123")).role(Role.OWNER).build()));
            owner2 = userRepository.findByEmail("sunil@staynearme.in").orElseGet(() ->
                    userRepository.save(User.builder()
                            .name("Sunil Sharma").email("sunil@staynearme.in").phoneNumber("+919800000003")
                            .password(passwordEncoder.encode("owner123")).role(Role.OWNER).build()));
            owner3 = userRepository.findByEmail("priya@staynearme.in").orElseGet(() ->
                    userRepository.save(User.builder()
                            .name("Priya Singh").email("priya@staynearme.in").phoneNumber("+919800000004")
                            .password(passwordEncoder.encode("owner123")).role(Role.OWNER).build()));
        } else {
            // Fresh database — create all demo users
            userRepository.save(User.builder()
                    .name("Admin").email("admin@staynearme.in").phoneNumber("+919800000001")
                    .password(passwordEncoder.encode("admin123")).role(Role.ADMIN).build());

            owner1 = userRepository.save(User.builder()
                    .name("Rajesh Kumar").email("rajesh@staynearme.in").phoneNumber("+919800000002")
                    .password(passwordEncoder.encode("owner123")).role(Role.OWNER).build());

            owner2 = userRepository.save(User.builder()
                    .name("Sunil Sharma").email("sunil@staynearme.in").phoneNumber("+919800000003")
                    .password(passwordEncoder.encode("owner123")).role(Role.OWNER).build());

            owner3 = userRepository.save(User.builder()
                    .name("Priya Singh").email("priya@staynearme.in").phoneNumber("+919800000004")
                    .password(passwordEncoder.encode("owner123")).role(Role.OWNER).build());

            userRepository.save(User.builder()
                    .name("Amit Student").email("amit@gmail.com").phoneNumber("+919800000005")
                    .password(passwordEncoder.encode("user1234")).role(Role.USER).build());
        }

        // ---- HOTELS in Bettiah ----
        Room hotel1 = roomRepository.save(Room.builder()
                .title("Hotel Grand Palace - Deluxe AC Room")
                .description("Experience luxury at the heart of Bettiah. Our deluxe AC rooms come with premium bedding, flat-screen TV, 24/7 room service, and complimentary breakfast. Located near Main Chowk with easy access to markets and transport.")
                .price(1800.0)
                .locationName("Main Chowk, Bettiah")
                .latitude(26.8022)
                .longitude(84.5033)
                .roomType(RoomType.HOTEL)
                .facilities(List.of("WiFi", "AC", "Parking", "Meals", "Attached Bathroom"))
                .contactNumber("+91 98765 43210")
                .availableRooms(8)
                .status(RoomStatus.APPROVED)
                .owner(owner1)
                .build());
        addImage(hotel1, "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&h=500&fit=crop");
        addImage(hotel1, "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&h=500&fit=crop");

        Room hotel2 = roomRepository.save(Room.builder()
                .title("Hotel Sagar Inn - Standard Room")
                .description("Affordable and clean stay in the center of Bettiah. Ideal for business travelers and families. All rooms feature clean linen, attached bathroom, and TV. Close to railway station.")
                .price(900.0)
                .locationName("Station Road, Bettiah")
                .latitude(26.8035)
                .longitude(84.5050)
                .roomType(RoomType.HOTEL)
                .facilities(List.of("WiFi", "Parking", "Attached Bathroom"))
                .contactNumber("+91 98765 43211")
                .availableRooms(3)
                .status(RoomStatus.APPROVED)
                .owner(owner1)
                .build());
        addImage(hotel2, "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&h=500&fit=crop");
        addImage(hotel2, "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&h=500&fit=crop");

        Room hotel3 = roomRepository.save(Room.builder()
                .title("Hotel Royal Residency - Premium Suite")
                .description("The finest hotel in Bettiah with premium suites, conference hall, and banquet facility. Perfect for weddings, business trips, and family stays. Rooftop restaurant with panoramic view.")
                .price(2500.0)
                .locationName("Civil Lines, Bettiah")
                .latitude(26.8010)
                .longitude(84.5020)
                .roomType(RoomType.HOTEL)
                .facilities(List.of("WiFi", "AC", "Parking", "Meals", "Laundry", "Attached Bathroom"))
                .contactNumber("+91 98765 43212")
                .availableRooms(5)
                .status(RoomStatus.APPROVED)
                .owner(owner2)
                .build());
        addImage(hotel3, "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&h=500&fit=crop");
        addImage(hotel3, "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&h=500&fit=crop");

        // ---- PGs in Bettiah ----
        Room pg1 = roomRepository.save(Room.builder()
                .title("Sharma Boys PG - Near College")
                .description("Well-maintained boys PG located just 2 minutes from BN College, Bettiah. Homely food, clean rooms, and friendly environment. Perfect for college students. Monthly mess charges included.")
                .price(4500.0)
                .locationName("College Road, Bettiah")
                .latitude(26.8050)
                .longitude(84.5065)
                .roomType(RoomType.PG)
                .facilities(List.of("WiFi", "Meals", "Study Table", "Laundry"))
                .contactNumber("+91 98765 43213")
                .availableRooms(6)
                .status(RoomStatus.APPROVED)
                .owner(owner2)
                .build());
        addImage(pg1, "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&h=500&fit=crop");
        addImage(pg1, "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=500&fit=crop");

        Room pg2 = roomRepository.save(Room.builder()
                .title("Gupta Girls PG - Safe & Secure")
                .description("Safe and secure girls PG with CCTV surveillance, warden facility, and home-cooked meals. Located in a peaceful residential area near Bettiah bus stand. Visiting hours strictly maintained.")
                .price(5000.0)
                .locationName("Gandhi Nagar, Bettiah")
                .latitude(26.8015)
                .longitude(84.5040)
                .roomType(RoomType.PG)
                .facilities(List.of("WiFi", "AC", "Meals", "Laundry", "Attached Bathroom"))
                .contactNumber("+91 98765 43214")
                .availableRooms(4)
                .status(RoomStatus.APPROVED)
                .owner(owner3)
                .build());
        addImage(pg2, "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=500&fit=crop");

        Room pg3 = roomRepository.save(Room.builder()
                .title("New Bharat PG - Affordable Stay")
                .description("Budget-friendly PG near Bettiah court area. Spacious rooms, common kitchen, and rooftop. Suitable for working professionals and students. No security deposit required.")
                .price(3500.0)
                .locationName("Court Road, Bettiah")
                .latitude(26.8040)
                .longitude(84.5055)
                .roomType(RoomType.PG)
                .facilities(List.of("WiFi", "Parking", "Study Table"))
                .contactNumber("+91 98765 43215")
                .availableRooms(2)
                .status(RoomStatus.APPROVED)
                .owner(owner1)
                .build());
        addImage(pg3, "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=500&fit=crop");

        // ---- Student Rooms in Bettiah ----
        Room student1 = roomRepository.save(Room.builder()
                .title("Furnished Single Room - BN College Area")
                .description("Fully furnished single room ideal for students of BN College. Includes bed, study table, wardrobe, and high-speed WiFi. Landlord stays in the same compound. Safe neighbourhood.")
                .price(3000.0)
                .locationName("BN College Road, Bettiah")
                .latitude(26.8055)
                .longitude(84.5070)
                .roomType(RoomType.STUDENT)
                .facilities(List.of("WiFi", "Study Table", "Attached Bathroom"))
                .contactNumber("+91 98765 43216")
                .availableRooms(1)
                .status(RoomStatus.APPROVED)
                .owner(owner3)
                .build());
        addImage(student1, "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&h=500&fit=crop");
        addImage(student1, "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800&h=500&fit=crop");

        Room student2 = roomRepository.save(Room.builder()
                .title("Shared Room for Students - Budget Friendly")
                .description("Affordable shared room for 2 students near Bettiah market. Basic furniture provided. Common bathroom. Ideal for students looking for a budget option close to coaching centers.")
                .price(2000.0)
                .locationName("Bazar Road, Bettiah")
                .latitude(26.8030)
                .longitude(84.5045)
                .roomType(RoomType.STUDENT)
                .facilities(List.of("WiFi", "Study Table"))
                .contactNumber("+91 98765 43217")
                .availableRooms(3)
                .status(RoomStatus.APPROVED)
                .owner(owner2)
                .build());
        addImage(student2, "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=500&fit=crop");

        Room student3 = roomRepository.save(Room.builder()
                .title("AC Room with Balcony - Premium Student Room")
                .description("Premium fully-furnished AC room with private balcony. Features include king-size bed, study desk, high-speed WiFi, and attached western toilet. Located in a gated colony near medical college.")
                .price(6000.0)
                .locationName("Medical College Road, Bettiah")
                .latitude(26.8005)
                .longitude(84.5080)
                .roomType(RoomType.STUDENT)
                .facilities(List.of("WiFi", "AC", "Study Table", "Attached Bathroom", "Geyser"))
                .contactNumber("+91 98765 43218")
                .availableRooms(2)
                .status(RoomStatus.APPROVED)
                .owner(owner3)
                .build());
        addImage(student3, "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=500&fit=crop");
        addImage(student3, "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800&h=500&fit=crop");

        // ---- Additional rooms in real Bettiah locations ----
        Room hotel4 = roomRepository.save(Room.builder()
                .title("Hotel Maharaja - Budget Stay")
                .description("Clean budget hotel near Bettiah Bus Stand. Walking distance to local market and hospital. 24hr check-in available. Best for short stays and travelers passing through West Champaran.")
                .price(700.0)
                .locationName("Bus Stand Road, Bettiah")
                .latitude(26.7985)
                .longitude(84.5015)
                .roomType(RoomType.HOTEL)
                .facilities(List.of("WiFi", "Parking", "Attached Bathroom"))
                .contactNumber("+91 98765 43220")
                .availableRooms(6)
                .status(RoomStatus.APPROVED)
                .owner(owner1)
                .build());
        addImage(hotel4, "https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&h=500&fit=crop");

        Room pg4 = roomRepository.save(Room.builder()
                .title("Yadav Boys PG - Chanpatia Road")
                .description("Spacious boys PG on Chanpatia Road, Bettiah. Near district hospital and government offices. Tiffin service, water purifier, and CCTV security. Monthly and daily options available.")
                .price(3800.0)
                .locationName("Chanpatia Road, Bettiah")
                .latitude(26.7995)
                .longitude(84.5090)
                .roomType(RoomType.PG)
                .facilities(List.of("WiFi", "Meals", "Parking", "Geyser"))
                .contactNumber("+91 98765 43221")
                .availableRooms(5)
                .status(RoomStatus.APPROVED)
                .owner(owner2)
                .build());
        addImage(pg4, "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=500&fit=crop");

        Room student4 = roomRepository.save(Room.builder()
                .title("Cozy Room Near Gandhian Ashram")
                .description("Quiet single room for serious students near Gandhian Ashram area, Bettiah. Peaceful environment ideal for exam preparation. Local library within walking distance.")
                .price(2500.0)
                .locationName("Gandhian Ashram, Bettiah")
                .latitude(26.8060)
                .longitude(84.5025)
                .roomType(RoomType.STUDENT)
                .facilities(List.of("WiFi", "Study Table"))
                .contactNumber("+91 98765 43222")
                .availableRooms(2)
                .status(RoomStatus.APPROVED)
                .owner(owner3)
                .build());
        addImage(student4, "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800&h=500&fit=crop");

        // One PENDING room for admin demo
        Room pendingRoom = roomRepository.save(Room.builder()
                .title("New PG Opening - Coming Soon!")
                .description("Brand new PG opening near Bettiah railway station. Modern amenities, spacious rooms, and garden area. Apply early for discounted rates.")
                .price(4000.0)
                .locationName("Railway Station Road, Bettiah")
                .latitude(26.8025)
                .longitude(84.5060)
                .roomType(RoomType.PG)
                .facilities(List.of("WiFi", "AC", "Meals", "Parking"))
                .contactNumber("+91 98765 43219")
                .availableRooms(10)
                .status(RoomStatus.PENDING)
                .owner(owner1)
                .build());
        addImage(pendingRoom, "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=500&fit=crop");

        System.out.println("=== Demo data seeded successfully! ===");
        System.out.println("Admin:  admin@staynearme.in / admin123 / +919800000001");
        System.out.println("Owner1: rajesh@staynearme.in / owner123 / +919800000002");
        System.out.println("Owner2: sunil@staynearme.in / owner123 / +919800000003");
        System.out.println("Owner3: priya@staynearme.in / owner123 / +919800000004");
        System.out.println("User:   amit@gmail.com / user1234 / +919800000005");
    }

    private void addImage(Room room, String url) {
        roomImageRepository.save(RoomImage.builder()
                .imageUrl(url)
                .room(room)
                .build());
    }
}
