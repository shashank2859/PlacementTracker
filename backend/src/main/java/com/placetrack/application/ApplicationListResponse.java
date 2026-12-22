package com.placetrack.application;

import java.math.BigDecimal;
import java.time.Instant;

public record ApplicationListResponse(
        Long applicationId,
        String companyName,
        String jobTitle,
        BigDecimal packageLpa,
        Long driveId,
        Instant appliedAt,
        ApplicationStatus status
) {

    public static ApplicationListResponse from(
            PlacementApplication application
    ) {
        return new ApplicationListResponse(
                application.getId(),
                application.getDrive().getCompany().getName(),
                application.getDrive().getTitle(),
                application.getDrive().getPackageLpa(),
                application.getDrive().getId(),
                application.getAppliedAt(),
                application.getStatus()
        );
    }
}
