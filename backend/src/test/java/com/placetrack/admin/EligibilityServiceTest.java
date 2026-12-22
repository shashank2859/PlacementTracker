package com.placetrack.admin;

import com.placetrack.auth.StudentBranch;
import com.placetrack.auth.StudentProfile;
import com.placetrack.auth.User;
import com.placetrack.auth.UserRole;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class EligibilityServiceTest {

    private final EligibilityService eligibilityService =
            new EligibilityService();

    @Test
    void evaluatesCgpaBranchBacklogAndDeadlineCriteria() {
        Company company = new Company(
                "Eligibility Company",
                null,
                null
        );
        PlacementDrive drive = new PlacementDrive(
                company,
                "Engineer",
                "SDE",
                BigDecimal.valueOf(8),
                BigDecimal.valueOf(7),
                2,
                Instant.now().plusSeconds(3600),
                Set.of(StudentBranch.CSE, StudentBranch.ISE)
        );
        StudentProfile student = new StudentProfile(
                new User(
                        "eligible@example.test",
                        "hash",
                        UserRole.STUDENT
                ),
                "Eligible Student",
                "ELIGIBLE",
                StudentBranch.CSE
        );
        student.update(
                "Eligible Student",
                StudentBranch.CSE,
                BigDecimal.valueOf(8),
                1,
                null
        );

        EligibilityResult eligible = eligibilityService.evaluate(
                student,
                drive,
                Instant.now()
        );
        assertTrue(eligible.eligible());

        student.update(
                "Eligible Student",
                StudentBranch.ECE,
                BigDecimal.valueOf(6),
                3,
                null
        );
        EligibilityResult ineligible = eligibilityService.evaluate(
                student,
                drive,
                Instant.now()
        );
        assertFalse(ineligible.eligible());
        assertFalse(ineligible.cgpaEligible());
        assertFalse(ineligible.branchEligible());
        assertFalse(ineligible.backlogEligible());
    }

    @Test
    void rejectsExpiredDeadline() {
        Company company = new Company("Deadline Company", null, null);
        PlacementDrive drive = new PlacementDrive(
                company,
                "Engineer",
                "SDE",
                BigDecimal.valueOf(8),
                BigDecimal.valueOf(7),
                2,
                Instant.now().minusSeconds(1),
                Set.of(StudentBranch.CSE)
        );
        StudentProfile student = new StudentProfile(
                new User(
                        "deadline@example.test",
                        "hash",
                        UserRole.STUDENT
                ),
                "Deadline Student",
                "DEADLINE",
                StudentBranch.CSE
        );
        student.update(
                "Deadline Student",
                StudentBranch.CSE,
                BigDecimal.valueOf(8),
                0,
                null
        );

        EligibilityResult result = eligibilityService.evaluate(
                student,
                drive,
                Instant.now()
        );

        assertFalse(result.deadlineEligible());
        assertFalse(result.eligible());
    }
}
