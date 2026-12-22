package com.placetrack.application;

import java.time.Instant;

public record ApplicationResponse(
        Long applicationId,
        Long driveId,
        ApplicationStatus status,
        Instant appliedAt
) {

    public static ApplicationResponse from(PlacementApplication application) {
        return new ApplicationResponse(
                application.getId(),
                application.getDrive().getId(),
                application.getStatus(),
                application.getAppliedAt()
        );
    }
}
