package com.placetrack.application;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/students/me")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @GetMapping("/drives")
    public List<StudentDriveResponse> listAvailableDrives(
            Authentication authentication
    ) {
        return applicationService.listAvailableDrives(authentication);
    }

    @GetMapping("/drives/{driveId}")
    public StudentDriveResponse getDrive(
            Authentication authentication,
            @PathVariable Long driveId
    ) {
        return applicationService.getDrive(authentication, driveId);
    }

    @GetMapping("/drives/{driveId}/eligibility")
    public EligibilityResponse getEligibility(
            Authentication authentication,
            @PathVariable Long driveId
    ) {
        return applicationService.getEligibility(authentication, driveId);
    }

    @PostMapping("/drives/{driveId}/applications")
    public ResponseEntity<ApplicationResponse> apply(
            Authentication authentication,
            @PathVariable Long driveId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.apply(authentication, driveId));
    }

    @GetMapping("/applications")
    public List<ApplicationListResponse> listApplications(
            Authentication authentication
    ) {
        return applicationService.listApplications(authentication);
    }

    @GetMapping("/applications/{applicationId}")
    public ApplicationListResponse getApplication(
            Authentication authentication,
            @PathVariable Long applicationId
    ) {
        return applicationService.getApplication(
                authentication,
                applicationId
        );
    }
}
