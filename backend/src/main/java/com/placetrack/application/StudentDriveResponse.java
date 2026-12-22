package com.placetrack.application;

import com.placetrack.admin.EligibilityResult;
import com.placetrack.admin.PlacementDrive;
import com.placetrack.auth.StudentBranch;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public record StudentDriveResponse(
        Long driveId,
        String companyName,
        String jobTitle,
        String jobRole,
        BigDecimal packageLpa,
        BigDecimal minimumCgpa,
        int maximumBacklogs,
        Set<StudentBranch> allowedBranches,
        Instant applicationDeadline,
        String driveStatus,
        boolean eligible,
        List<String> eligibilityReasons,
        boolean alreadyApplied
) {

    public static StudentDriveResponse from(
            PlacementDrive drive,
            EligibilityResult eligibility,
            List<String> reasons,
            boolean alreadyApplied
    ) {
        return new StudentDriveResponse(
                drive.getId(),
                drive.getCompany().getName(),
                drive.getTitle(),
                drive.getRole(),
                drive.getPackageLpa(),
                drive.getMinimumCgpa(),
                drive.getMaximumBacklogs(),
                drive.getAllowedBranches(),
                drive.getDeadline(),
                drive.getStatus().name(),
                eligibility.eligible(),
                reasons,
                alreadyApplied
        );
    }
}
