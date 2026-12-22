package com.placetrack.admin;

import com.placetrack.auth.StudentBranch;
import com.placetrack.auth.StudentProfile;

import java.math.BigDecimal;

public record StudentAdminResponse(
        Long userId,
        String email,
        String fullName,
        String usn,
        StudentBranch branch,
        BigDecimal cgpa,
        int backlogs,
        String phone,
        boolean hasResume
) {

    public static StudentAdminResponse from(StudentProfile profile) {
        return new StudentAdminResponse(
                profile.getUserId(),
                profile.getUserEmail(),
                profile.getFullName(),
                profile.getUsn(),
                profile.getBranch(),
                profile.getCgpa(),
                profile.getBacklogs(),
                profile.getPhone(),
                profile.getResumePath() != null
        );
    }
}
