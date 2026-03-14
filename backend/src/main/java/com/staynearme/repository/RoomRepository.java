package com.staynearme.repository;

import com.staynearme.entity.Room;
import com.staynearme.entity.RoomStatus;
import com.staynearme.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByOwnerId(Long ownerId);

    List<Room> findByStatus(RoomStatus status);

    @Query("SELECT r FROM Room r WHERE r.status = 'APPROVED' AND r.availableRooms > 0 " +
           "AND (:location IS NULL OR LOWER(r.locationName) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:minPrice IS NULL OR r.price >= :minPrice) " +
           "AND (:maxPrice IS NULL OR r.price <= :maxPrice) " +
           "AND (:roomType IS NULL OR r.roomType = :roomType)")
    List<Room> searchRooms(
            @Param("location") String location,
            @Param("minPrice") Double minPrice,
            @Param("maxPrice") Double maxPrice,
            @Param("roomType") RoomType roomType
    );

    List<Room> findByStatusAndAvailableRoomsGreaterThan(RoomStatus status, Integer minAvailable);
}
