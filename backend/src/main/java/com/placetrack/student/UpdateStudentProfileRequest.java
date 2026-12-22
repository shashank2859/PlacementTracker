package com.placetrack.student;

import com.placetrack.auth.StudentBranch;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpdateStudentProfileRequest(
        @NotBlank @Size(max = 120) String fullName,
        @NotNull StudentBranch branch,
        @NotNull @DecimalMin("0") @DecimalMax("10") BigDecimal cgpa,
        @NotNull @Min(0) Integer backlogs,
        @Size(max = 20) String phone
) {
}
