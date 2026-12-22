package com.placetrack.admin;

public record RecruiterResponse(
        Long id,
        String email,
        String role,
        boolean enabled,
        Long companyId,
        String companyName
) {

    public static RecruiterResponse from(RecruiterProfile profile) {
        return new RecruiterResponse(
                profile.getUserId(),
                profile.getUser().getEmail(),
                profile.getUser().getRole().name(),
                profile.getUser().isEnabled(),
                profile.getCompany().getId(),
                profile.getCompany().getName()
        );
    }
}
