package com.staynearme.service;

import com.staynearme.dto.RoomResponse;
import com.staynearme.dto.UserResponse;
import com.staynearme.entity.Room;
import com.staynearme.entity.RoomImage;
import com.staynearme.entity.RoomStatus;
import com.staynearme.entity.User;
import com.staynearme.exception.ResourceNotFoundException;
import com.staynearme.repository.RoomImageRepository;
import com.staynearme.repository.RoomRepository;
import com.staynearme.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final RoomImageRepository roomImageRepository;
    private final FileStorageService fileStorageService;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }

    public List<RoomResponse> getAllRooms() {
        return roomRepository.findAll().stream()
                .map(this::mapToRoomResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public RoomResponse approveRoom(Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));

        room.setStatus(RoomStatus.APPROVED);
        Room saved = roomRepository.save(room);
        return mapToRoomResponse(saved);
    }

    @Transactional
    public void deleteRoom(Long roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with id: " + roomId));

        List<RoomImage> images = roomImageRepository.findByRoomId(room.getId());
        for (RoomImage img : images) {
            fileStorageService.deleteFile(img.getImageUrl());
        }

        roomRepository.delete(room);
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .build();
    }

    private RoomResponse mapToRoomResponse(Room room) {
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
                .status(room.getStatus().name())
                .ownerName(room.getOwner().getName())
                .ownerId(room.getOwner().getId())
                .imageUrls(imageUrls)
                .createdAt(room.getCreatedAt())
                .build();
    }
}
