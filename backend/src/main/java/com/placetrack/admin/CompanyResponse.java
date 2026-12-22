package com.placetrack.admin;

public record CompanyResponse(
        Long id,
        String name,
        String website,
        String description,
        boolean active
) {

    public static CompanyResponse from(Company company) {
        return new CompanyResponse(
                company.getId(),
                company.getName(),
                company.getWebsite(),
                company.getDescription(),
                company.isActive()
        );
    }
}
