package com.staynearme.controller;

import com.staynearme.dto.RoomRequest;
import com.staynearme.dto.RoomResponse;
import com.staynearme.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    @GetMapping
    public ResponseEntity<List<RoomResponse>> getAllRooms(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String roomType,
            @RequestParam(required = false) String facility,
            @RequestParam(required = false, defaultValue = "newest") String sortBy) {

        List<RoomResponse> rooms;
        if (location != null || minPrice != null || maxPrice != null || roomType != null || facility != null) {
            rooms = roomService.searchRooms(location, minPrice, maxPrice, roomType, facility, sortBy);
        } else {
            rooms = roomService.getAllApprovedRooms(sortBy);
        }
        return ResponseEntity.ok(rooms);
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoomResponse> getRoomById(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.getRoomById(id));
    }

    @GetMapping("/my-listings")
    public ResponseEntity<List<RoomResponse>> getMyListings(Authentication authentication) {
        return ResponseEntity.ok(roomService.getRoomsByOwner(authentication.getName()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RoomResponse> createRoom(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("locationName") String locationName,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude,
            @RequestParam("roomType") String roomType,
            @RequestParam(value = "facilities", required = false) List<String> facilities,
            @RequestParam("contactNumber") String contactNumber,
            @RequestParam(value = "availableRooms", required = false) Integer availableRooms,
            @RequestParam(value = "images", required = false) List<MultipartFile> images,
            Authentication authentication) {

        RoomRequest request = new RoomRequest();
        request.setTitle(title);
        request.setDescription(description);
        request.setPrice(price);
        request.setLocationName(locationName);
        request.setLatitude(latitude);
        request.setLongitude(longitude);
        request.setRoomType(roomType);
        request.setFacilities(facilities);
        request.setContactNumber(contactNumber);
        request.setAvailableRooms(availableRooms);

        RoomResponse response = roomService.createRoom(request, images, authentication.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<RoomResponse> updateRoom(
            @PathVariable Long id,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("price") Double price,
            @RequestParam("locationName") String locationName,
            @RequestParam(value = "latitude", required = false) Double latitude,
            @RequestParam(value = "longitude", required = false) Double longitude,
            @RequestParam("roomType") String roomType,
            @RequestParam(value = "facilities", required = false) List<String> facilities,
            @RequestParam("contactNumber") String contactNumber,
            @RequestParam(value = "availableRooms", required = false) Integer availableRooms,
            @RequestParam(value = "images", required = false) List<MultipartFile> images,
            Authentication authentication) {

        RoomRequest request = new RoomRequest();
        request.setTitle(title);
        request.setDescription(description);
        request.setPrice(price);
        request.setLocationName(locationName);
        request.setLatitude(latitude);
        request.setLongitude(longitude);
        request.setRoomType(roomType);
        request.setFacilities(facilities);
        request.setContactNumber(contactNumber);
        request.setAvailableRooms(availableRooms);

        RoomResponse response = roomService.updateRoom(id, request, images, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<RoomResponse> updateAvailability(
            @PathVariable Long id,
            @RequestParam("count") Integer count,
            Authentication authentication) {
        RoomResponse response = roomService.updateAvailability(id, count, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRoom(@PathVariable Long id, Authentication authentication) {
        roomService.deleteRoom(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}
