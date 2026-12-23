package com.placetrack.recruiter;

import com.placetrack.admin.RecruiterProfile;
import com.placetrack.admin.RecruiterProfileRepository;
import com.placetrack.admin.DriveResponse;
import com.placetrack.admin.PlacementDrive;
import com.placetrack.admin.PlacementDriveRepository;
import com.placetrack.application.PlacementApplication;
import com.placetrack.application.PlacementApplicationRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RecruiterService {

    private final RecruiterProfileRepository recruiterProfileRepository;
    private final PlacementDriveRepository placementDriveRepository;
    private final PlacementApplicationRepository applicationRepository;

    public RecruiterService(
            RecruiterProfileRepository recruiterProfileRepository,
            PlacementDriveRepository placementDriveRepository,
            PlacementApplicationRepository applicationRepository
    ) {
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.placementDriveRepository = placementDriveRepository;
        this.applicationRepository = applicationRepository;
    }

    @Transactional(readOnly = true)
    public RecruiterMeResponse getMe(Authentication authentication) {
        RecruiterProfile profile = recruiterProfileRepository
                .findByUserEmail(authentication.getName())
                .orElseThrow(RecruiterProfileNotFoundException::new);

        if (profile.getCompany() == null) {
            throw new RecruiterProfileNotFoundException();
        }

        return RecruiterMeResponse.from(profile);
    }

    @Transactional(readOnly = true)
    public java.util.List<DriveResponse> listDrives(
            Authentication authentication
    ) {
        Long companyId = findRecruiterProfile(authentication).getCompany().getId();
        return placementDriveRepository.findByCompanyId(companyId).stream()
                .map(DriveResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public DriveResponse getDrive(
            Authentication authentication,
            Long driveId
    ) {
        Long companyId = findRecruiterProfile(authentication).getCompany().getId();
        PlacementDrive drive = placementDriveRepository
                .findByIdAndCompanyId(driveId, companyId)
                .orElseThrow(() ->
                        new RecruiterDriveNotFoundException()
                );
        return DriveResponse.from(drive);
    }

    @Transactional(readOnly = true)
    public java.util.List<ApplicantResponse> listApplicants(
            Authentication authentication,
            Long driveId
    ) {
        Long companyId = findRecruiterProfile(authentication).getCompany().getId();
        placementDriveRepository.findByIdAndCompanyId(driveId, companyId)
                .orElseThrow(RecruiterDriveNotFoundException::new);
        return applicationRepository.findByDriveIdAndCompanyId(
                        driveId,
                        companyId
                ).stream()
                .map(ApplicantResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ApplicantResponse getApplication(
            Authentication authentication,
            Long applicationId
    ) {
        Long companyId = findRecruiterProfile(authentication).getCompany().getId();
        PlacementApplication application =
                applicationRepository.findByIdAndCompanyId(
                                applicationId,
                                companyId
                        )
                        .orElseThrow(
                                RecruiterApplicationNotFoundException::new
                        );
        return ApplicantResponse.from(application);
    }

    private com.placetrack.admin.RecruiterProfile findRecruiterProfile(
            Authentication authentication
    ) {
        com.placetrack.admin.RecruiterProfile profile =
                recruiterProfileRepository.findByUserEmail(
                                authentication.getName()
                        )
                        .orElseThrow(RecruiterProfileNotFoundException::new);
        if (profile.getCompany() == null) {
            throw new RecruiterProfileNotFoundException();
        }
        return profile;
    }
}
