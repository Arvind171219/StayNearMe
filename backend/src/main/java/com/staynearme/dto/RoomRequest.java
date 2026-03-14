package com.staynearme.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.util.List;

@Data
public class RoomRequest {

    @NotBlank(message = "Title is required")
    private String title;

    private String description;

    @NotNull(message = "Price is required")
    @Positive(message = "Price must be positive")
    private Double price;

    @NotBlank(message = "Location is required")
    private String locationName;

    private Double latitude;

    private Double longitude;

    @NotBlank(message = "Room type is required")
    private String roomType;

    private List<String> facilities;

    @NotBlank(message = "Contact number is required")
    private String contactNumber;

    private Integer availableRooms;
}
