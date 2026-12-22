package com.placetrack.admin;

public record EligibilityResult(
        boolean eligible,
        boolean cgpaEligible,
        boolean branchEligible,
        boolean backlogEligible,
        boolean deadlineEligible
) {

    public static EligibilityResult from(
            boolean cgpaEligible,
            boolean branchEligible,
            boolean backlogEligible,
            boolean deadlineEligible
    ) {
        return new EligibilityResult(
                cgpaEligible && branchEligible && backlogEligible && deadlineEligible,
                cgpaEligible,
                branchEligible,
                backlogEligible,
                deadlineEligible
        );
    }
}
