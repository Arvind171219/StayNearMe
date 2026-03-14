package com.staynearme.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@Builder
public class BookingResponse {
    private Long id;
    private Long roomId;
    private String roomTitle;
    private String roomLocation;
    private Double roomPrice;
    private String roomImage;
    private String ownerName;
    private String ownerPhone;
    private String userName;
    private String userEmail;
    private String userPhone;
    private LocalDate checkInDate;
    private Integer durationMonths;
    private String message;
    private String status;
    private LocalDateTime createdAt;
}
