package com.placetrack.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CompanyRequest(
        @NotBlank @Size(max = 150) String name,
        @Size(max = 255) String website,
        @Size(max = 2000) String description
) {
}
