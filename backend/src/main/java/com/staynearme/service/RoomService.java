package com.staynearme.service;

import com.staynearme.dto.RoomRequest;
import com.staynearme.dto.RoomResponse;
import com.staynearme.entity.*;
import com.staynearme.exception.ResourceNotFoundException;
import com.staynearme.exception.UnauthorizedException;
import com.staynearme.repository.RoomImageRepository;
import com.staynearme.repository.RoomRepository;
import com.staynearme.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomImageRepository roomImageRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    @Transactional
    public RoomResponse createRoom(RoomRequest request, List<MultipartFile> images, String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (owner.getRole() != Role.OWNER) {
            throw new UnauthorizedException("Only owners can create room listings");
        }

        Room room = Room.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .locationName(request.getLocationName())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .roomType(RoomType.valueOf(request.getRoomType().toUpperCase()))
                .facilities(request.getFacilities() != null ? request.getFacilities() : new ArrayList<>())
                .contactNumber(request.getContactNumber())
                .availableRooms(request.getAvailableRooms() != null ? request.getAvailableRooms() : 1)
                .status(RoomStatus.PENDING)
                .owner(owner)
                .build();

        Room savedRoom = roomRepository.save(room);

        if (images != null && !images.isEmpty()) {
            for (MultipartFile image : images) {
                if (!image.isEmpty()) {
                    String imageUrl = fileStorageService.storeFile(image);
                    RoomImage roomImage = RoomImage.builder()
                            .imageUrl(imageUrl)
                            .room(savedRoom)
                            .build();
                    roomImageRepository.save(roomImage);
                }
            }
        }

        return mapToResponse(savedRoom);
    }

    public List<RoomResponse> getAllApprovedRooms(String sortBy) {
        List<Room> rooms;

        if ("price_asc".equals(sortBy)) {
            rooms = roomRepository.findByStatusAndAvailableRoomsGreaterThan(RoomStatus.APPROVED, 0).stream()
                    .sorted((a, b) -> Double.compare(a.getPrice(), b.getPrice()))
                    .collect(Collectors.toList());
        } else if ("newest".equals(sortBy)) {
            rooms = roomRepository.findByStatusAndAvailableRoomsGreaterThan(RoomStatus.APPROVED, 0).stream()
                    .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                    .collect(Collectors.toList());
        } else {
            rooms = roomRepository.findByStatusAndAvailableRoomsGreaterThan(RoomStatus.APPROVED, 0);
        }

        return rooms.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<RoomResponse> searchRooms(String location, Double minPrice, Double maxPrice,
                                          String roomType, String facility, String sortBy) {
        RoomType type = null;
        if (roomType != null && !roomType.isBlank()) {
            type = RoomType.valueOf(roomType.toUpperCase());
        }

        List<Room> rooms = roomRepository.searchRooms(
                location != null && !location.isBlank() ? location : null,
                minPrice, maxPrice, type
        );

        if (facility != null && !facility.isBlank()) {
            rooms = rooms.stream()
                    .filter(r -> r.getFacilities().stream()
                            .anyMatch(f -> f.equalsIgnoreCase(facility)))
                    .collect(Collectors.toList());
        }

        if ("price_asc".equals(sortBy)) {
            rooms.sort((a, b) -> Double.compare(a.getPrice(), b.getPrice()));
        } else if ("newest".equals(sortBy)) {
            rooms.sort((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()));
        }

        return rooms.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));
        return mapToResponse(room);
    }

    public List<RoomResponse> getRoomsByOwner(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        List<Room> rooms = roomRepository.findByOwnerId(owner.getId());
        return rooms.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request, List<MultipartFile> newImages, String ownerEmail) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));

        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!room.getOwner().getId().equals(owner.getId())) {
            throw new UnauthorizedException("You can only edit your own listings");
        }

        room.setTitle(request.getTitle());
        room.setDescription(request.getDescription());
        room.setPrice(request.getPrice());
        room.setLocationName(request.getLocationName());
        room.setLatitude(request.getLatitude());
        room.setLongitude(request.getLongitude());
        room.setRoomType(RoomType.valueOf(request.getRoomType().toUpperCase()));
        room.setFacilities(request.getFacilities() != null ? request.getFacilities() : new ArrayList<>());
        room.setContactNumber(request.getContactNumber());
        room.setAvailableRooms(request.getAvailableRooms() != null ? request.getAvailableRooms() : room.getAvailableRooms());

        if (newImages != null && !newImages.isEmpty()) {
            // Delete old images
            List<RoomImage> oldImages = roomImageRepository.findByRoomId(room.getId());
            for (RoomImage img : oldImages) {
                fileStorageService.deleteFile(img.getImageUrl());
            }
            roomImageRepository.deleteAll(oldImages);

            // Save new images
            for (MultipartFile image : newImages) {
                if (!image.isEmpty()) {
                    String imageUrl = fileStorageService.storeFile(image);
                    RoomImage roomImage = RoomImage.builder()
                            .imageUrl(imageUrl)
                            .room(room)
                            .build();
                    roomImageRepository.save(roomImage);
                }
            }
        }

        Room updatedRoom = roomRepository.save(room);
        return mapToResponse(updatedRoom);
    }

    @Transactional
    public RoomResponse updateAvailability(Long id, Integer count, String ownerEmail) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));

        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!room.getOwner().getId().equals(owner.getId())) {
            throw new UnauthorizedException("You can only update your own listings");
        }

        if (count < 0) {
            throw new IllegalArgumentException("Available rooms cannot be negative");
        }

        room.setAvailableRooms(count);
        Room updatedRoom = roomRepository.save(room);
        return mapToResponse(updatedRoom);
    }

    @Transactional
    public void deleteRoom(Long id, String ownerEmail) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + id));

        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!room.getOwner().getId().equals(owner.getId())) {
            throw new UnauthorizedException("You can only delete your own listings");
        }

        // Delete image files
        List<RoomImage> images = roomImageRepository.findByRoomId(room.getId());
        for (RoomImage img : images) {
            fileStorageService.deleteFile(img.getImageUrl());
        }

        roomRepository.delete(room);
    }

    private RoomResponse mapToResponse(Room room) {
        List<RoomImage> images = roomImageRepository.findByRoomId(room.getId());
        List<String> imageUrls = images.stream()
                .map(RoomImage::getImageUrl)
                .collect(Collectors.toList());

        return RoomResponse.builder()
                .id(room.getId())
                .title(room.getTitle())
                .description(room.getDescription())
                .price(room.getPrice())
                .locationName(room.getLocationName())
                .latitude(room.getLatitude())
                .longitude(room.getLongitude())
                .roomType(room.getRoomType().name())
                .facilities(room.getFacilities())
                .contactNumber(room.getContactNumber())
                .availableRooms(room.getAvailableRooms())
                .status(room.getStatus().name())
                .ownerName(room.getOwner().getName())
                .ownerEmail(room.getOwner().getEmail())
                .ownerPhone(room.getOwner().getPhoneNumber())
                .ownerId(room.getOwner().getId())
                .imageUrls(imageUrls)
                .createdAt(room.getCreatedAt())
                .build();
    }
}
