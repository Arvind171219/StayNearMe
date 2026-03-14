package com.staynearme.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@Builder
public class RoomResponse {

    private Long id;
    private String title;
    private String description;
    private Double price;
    private String locationName;
    private Double latitude;
    private Double longitude;
    private String roomType;
    private List<String> facilities;
    private String contactNumber;
    private Integer availableRooms;
    private String status;
    private String ownerName;
    private String ownerEmail;
    private String ownerPhone;
    private Long ownerId;
    private List<String> imageUrls;
    private LocalDateTime createdAt;
}
