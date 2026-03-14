package com.staynearme.repository;

import com.staynearme.entity.Booking;
import com.staynearme.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Booking> findByRoomOwnerIdOrderByCreatedAtDesc(Long ownerId);

    boolean existsByRoomIdAndUserIdAndStatusIn(Long roomId, Long userId, List<BookingStatus> statuses);
}
