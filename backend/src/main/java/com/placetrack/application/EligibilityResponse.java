package com.placetrack.application;

import com.placetrack.admin.EligibilityResult;
import com.placetrack.admin.PlacementDrive;
import com.placetrack.auth.StudentBranch;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

public record EligibilityResponse(
        Long driveId,
        boolean eligible,
        List<String> reasons,
        Criteria criteria
) {

    public static EligibilityResponse from(
            PlacementDrive drive,
            EligibilityResult result,
            List<String> reasons
    ) {
        return new EligibilityResponse(
                drive.getId(),
                result.eligible(),
                reasons,
                new Criteria(
                        drive.getMinimumCgpa(),
                        drive.getMaximumBacklogs(),
                        drive.getAllowedBranches()
                )
        );
    }

    public record Criteria(
            BigDecimal minCgpa,
            int maxBacklogs,
            Set<StudentBranch> allowedBranches
    ) {
    }
}
