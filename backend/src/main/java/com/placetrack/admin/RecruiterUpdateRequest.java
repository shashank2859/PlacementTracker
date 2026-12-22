package com.placetrack.admin;

import jakarta.validation.constraints.NotNull;

public record RecruiterUpdateRequest(
        @NotNull Long companyId,
        @NotNull Boolean enabled
) {
}
