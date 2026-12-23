package com.placetrack.recruiter;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.placetrack.admin.DriveResponse;

import java.util.List;

@RestController
@RequestMapping("/api/v1/recruiter")
public class RecruiterController {

    private final RecruiterService recruiterService;

    public RecruiterController(RecruiterService recruiterService) {
        this.recruiterService = recruiterService;
    }

    @GetMapping("/me")
    public ResponseEntity<RecruiterMeResponse> me(
            Authentication authentication
    ) {
        return ResponseEntity.ok(recruiterService.getMe(authentication));
    }

    @GetMapping("/drives")
    public ResponseEntity<List<DriveResponse>> listDrives(
            Authentication authentication
    ) {
        return ResponseEntity.ok(recruiterService.listDrives(authentication));
    }

    @GetMapping("/drives/{driveId}")
    public ResponseEntity<DriveResponse> getDrive(
            Authentication authentication,
            @PathVariable Long driveId
    ) {
        return ResponseEntity.ok(
                recruiterService.getDrive(authentication, driveId)
        );
    }

    @GetMapping("/drives/{driveId}/applications")
    public ResponseEntity<List<ApplicantResponse>> listApplicants(
            Authentication authentication,
            @PathVariable Long driveId
    ) {
        return ResponseEntity.ok(
                recruiterService.listApplicants(authentication, driveId)
        );
    }

    @GetMapping("/applications/{applicationId}")
    public ResponseEntity<ApplicantResponse> getApplication(
            Authentication authentication,
            @PathVariable Long applicationId
    ) {
        return ResponseEntity.ok(
                recruiterService.getApplication(authentication, applicationId)
        );
    }
}
