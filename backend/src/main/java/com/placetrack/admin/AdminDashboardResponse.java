package com.placetrack.admin;

public record AdminDashboardResponse(
        long totalStudents,
        long totalCompanies,
        long totalRecruiters,
        long totalPlacementDrives,
        long activePlacementDrives
) {
}
