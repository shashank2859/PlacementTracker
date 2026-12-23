package com.placetrack.recruiter;

import com.placetrack.admin.RecruiterProfile;

public record RecruiterMeResponse(
        Long recruiterId,
        String name,
        String email,
        Long companyId,
        String companyName,
        boolean companyActive
) {

    public static RecruiterMeResponse from(RecruiterProfile profile) {
        String email = profile.getUser().getEmail();
        int separator = email.indexOf('@');
        String name = separator > 0
                ? email.substring(0, separator)
                : email;

        return new RecruiterMeResponse(
                profile.getUserId(),
                name,
                email,
                profile.getCompany().getId(),
                profile.getCompany().getName(),
                profile.getCompany().isActive()
        );
    }
}
