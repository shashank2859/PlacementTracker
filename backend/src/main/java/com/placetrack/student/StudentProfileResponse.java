package com.placetrack.student;

import com.placetrack.auth.StudentBranch;
import com.placetrack.auth.StudentProfile;

import java.math.BigDecimal;

public record StudentProfileResponse(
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

    public static StudentProfileResponse from(StudentProfile profile) {
        return new StudentProfileResponse(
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
