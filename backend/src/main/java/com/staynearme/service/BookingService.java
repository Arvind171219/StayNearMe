package com.staynearme.service;

import com.staynearme.dto.BookingRequest;
import com.staynearme.dto.BookingResponse;
import com.staynearme.entity.*;
import com.staynearme.exception.ResourceNotFoundException;
import com.staynearme.exception.UnauthorizedException;
import com.staynearme.repository.BookingRepository;
import com.staynearme.repository.RoomRepository;
import com.staynearme.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    @Transactional
    public BookingResponse createBooking(Long roomId, BookingRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));

        if (room.getStatus() != RoomStatus.APPROVED) {
            throw new IllegalArgumentException("This room is not available for booking");
        }

        if (room.getAvailableRooms() <= 0) {
            throw new IllegalArgumentException("No rooms available");
        }

        if (room.getOwner().getId().equals(user.getId())) {
            throw new IllegalArgumentException("You cannot book your own room");
        }

        // Prevent duplicate active bookings
        boolean hasActiveBooking = bookingRepository.existsByRoomIdAndUserIdAndStatusIn(
                roomId, user.getId(), List.of(BookingStatus.PENDING, BookingStatus.CONFIRMED));
        if (hasActiveBooking) {
            throw new IllegalArgumentException("You already have an active booking for this room");
        }

        Booking booking = Booking.builder()
                .room(room)
                .user(user)
                .checkInDate(request.getCheckInDate())
                .durationMonths(request.getDurationMonths())
                .message(request.getMessage())
                .build();

        Booking saved = bookingRepository.save(booking);
        return mapToResponse(saved);
    }

    public List<BookingResponse> getMyBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public List<BookingResponse> getOwnerBookings(String ownerEmail) {
        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return bookingRepository.findByRoomOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse updateBookingStatus(Long bookingId, String status, String ownerEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        User owner = userRepository.findByEmail(ownerEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!booking.getRoom().getOwner().getId().equals(owner.getId())) {
            throw new UnauthorizedException("You can only manage bookings for your own rooms");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalArgumentException("Only pending bookings can be updated");
        }

        BookingStatus newStatus = BookingStatus.valueOf(status.toUpperCase());
        if (newStatus != BookingStatus.CONFIRMED && newStatus != BookingStatus.REJECTED) {
            throw new IllegalArgumentException("Status must be CONFIRMED or REJECTED");
        }

        booking.setStatus(newStatus);
        Booking updated = bookingRepository.save(booking);
        return mapToResponse(updated);
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, String userEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("You can only cancel your own bookings");
        }

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new IllegalArgumentException("Only pending bookings can be cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        Booking updated = bookingRepository.save(booking);
        return mapToResponse(updated);
    }

    private BookingResponse mapToResponse(Booking booking) {
        Room room = booking.getRoom();
        User user = booking.getUser();
        User owner = room.getOwner();

        String roomImage = null;
        if (room.getImages() != null && !room.getImages().isEmpty()) {
            roomImage = room.getImages().get(0).getImageUrl();
        }

        return BookingResponse.builder()
                .id(booking.getId())
                .roomId(room.getId())
                .roomTitle(room.getTitle())
                .roomLocation(room.getLocationName())
                .roomPrice(room.getPrice())
                .roomImage(roomImage)
                .ownerName(owner.getName())
                .ownerPhone(owner.getPhoneNumber())
                .userName(user.getName())
                .userEmail(user.getEmail())
                .userPhone(user.getPhoneNumber())
                .checkInDate(booking.getCheckInDate())
                .durationMonths(booking.getDurationMonths())
                .message(booking.getMessage())
                .status(booking.getStatus().name())
                .createdAt(booking.getCreatedAt())
                .build();
    }
}
