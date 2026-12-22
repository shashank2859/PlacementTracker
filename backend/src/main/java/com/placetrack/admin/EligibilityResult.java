package com.placetrack.admin;

public record EligibilityResult(
        boolean eligible,
        boolean cgpaEligible,
        boolean branchEligible,
        boolean backlogEligible,
        boolean deadlineEligible,
        boolean companyActive,
        boolean driveActive,
        boolean driveOpen
) {

    public static EligibilityResult from(
            boolean cgpaEligible,
            boolean branchEligible,
            boolean backlogEligible,
            boolean deadlineEligible,
            boolean companyActive,
            boolean driveActive,
            boolean driveOpen
    ) {
        return new EligibilityResult(
                cgpaEligible
                        && branchEligible
                        && backlogEligible
                        && deadlineEligible
                        && companyActive
                        && driveActive
                        && driveOpen,
                cgpaEligible,
                branchEligible,
                backlogEligible,
                deadlineEligible,
                companyActive,
                driveActive,
                driveOpen
        );
    }
}
