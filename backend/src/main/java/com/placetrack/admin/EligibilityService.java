package com.placetrack.admin;

import com.placetrack.auth.StudentProfile;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class EligibilityService {

    public EligibilityResult evaluate(
            StudentProfile student,
            PlacementDrive drive,
            Instant now
    ) {
        boolean cgpaEligible =
                student.getCgpa().compareTo(drive.getMinimumCgpa()) >= 0;
        boolean branchEligible =
                drive.getAllowedBranches().contains(student.getBranch());
        boolean backlogEligible =
                student.getBacklogs() <= drive.getMaximumBacklogs();
        boolean deadlineEligible = drive.getDeadline().isAfter(now);
        boolean companyActive = drive.getCompany().isActive();
        boolean driveActive = drive.isActive();
        boolean driveOpen = drive.getStatus() == DriveStatus.OPEN;

        return EligibilityResult.from(
                cgpaEligible,
                branchEligible,
                backlogEligible,
                deadlineEligible,
                companyActive,
                driveActive,
                driveOpen
        );
    }

    public EligibilityResult evaluate(
            StudentProfile student,
            PlacementDrive drive
    ) {
        return evaluate(student, drive, Instant.now());
    }
}
