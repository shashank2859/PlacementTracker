package com.placetrack.recruiter;

import com.placetrack.application.ApplicationStatus;
import com.placetrack.application.PlacementApplication;
import com.placetrack.auth.StudentBranch;

import java.math.BigDecimal;
import java.time.Instant;

public record ApplicantResponse(
        Long applicationId,
        ApplicationStatus status,
        Instant appliedAt,
        String studentName,
        String usn,
        StudentBranch branch,
        BigDecimal cgpa,
        int backlogs,
        boolean resumeAvailable,
        String phone
) {

    public static ApplicantResponse from(PlacementApplication application) {
        var student = application.getStudent();
        return new ApplicantResponse(
                application.getId(),
                application.getStatus(),
                application.getAppliedAt(),
                student.getFullName(),
                student.getUsn(),
                student.getBranch(),
                student.getCgpa(),
                student.getBacklogs(),
                student.getResumePath() != null,
                student.getPhone()
        );
    }
}
