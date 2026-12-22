package com.placetrack.admin;

import com.placetrack.auth.StudentBranch;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;

public record DriveRequest(
        @NotNull Long companyId,
        @NotBlank @Size(max = 150) String title,
        @NotBlank @Size(max = 120) String role,
        @NotNull @DecimalMin("0") BigDecimal packageLpa,
        @NotNull @DecimalMin("0") @DecimalMax("10") BigDecimal minimumCgpa,
        @NotNull @Min(0) Integer maximumBacklogs,
        @NotNull Instant deadline,
        @NotEmpty Set<StudentBranch> allowedBranches
) {
}
