package com.placetrack.student;

import com.placetrack.auth.StudentBranch;
import com.placetrack.auth.StudentProfile;

import java.math.BigDecimal;

public record StudentDashboardResponse(
        Long userId,
        String email,
        String fullName,
        String usn,
        StudentBranch branch,
        BigDecimal cgpa,
        int backlogs,
        String phone,
        boolean resumeUploaded
) {

    public static StudentDashboardResponse from(StudentProfile profile) {
        return new StudentDashboardResponse(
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
