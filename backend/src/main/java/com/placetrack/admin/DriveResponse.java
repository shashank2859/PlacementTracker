package com.placetrack.admin;

import com.placetrack.auth.StudentBranch;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;

public record DriveResponse(
        Long id,
        Long companyId,
        String companyName,
        String title,
        String role,
        BigDecimal packageLpa,
        BigDecimal minimumCgpa,
        int maximumBacklogs,
        Instant deadline,
        DriveStatus status,
        boolean active,
        Set<StudentBranch> allowedBranches
) {

    public static DriveResponse from(PlacementDrive drive) {
        return new DriveResponse(
                drive.getId(),
                drive.getCompany().getId(),
                drive.getCompany().getName(),
                drive.getTitle(),
                drive.getRole(),
                drive.getPackageLpa(),
                drive.getMinimumCgpa(),
                drive.getMaximumBacklogs(),
                drive.getDeadline(),
                drive.getStatus(),
                drive.isActive(),
                drive.getAllowedBranches()
        );
    }
}
