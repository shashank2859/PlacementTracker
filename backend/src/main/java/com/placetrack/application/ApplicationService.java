package com.placetrack.application;

import com.placetrack.admin.EligibilityResult;
import com.placetrack.admin.EligibilityService;
import com.placetrack.admin.PlacementDrive;
import com.placetrack.admin.PlacementDriveRepository;
import com.placetrack.auth.StudentProfile;
import com.placetrack.auth.StudentProfileRepository;
import com.placetrack.student.StudentProfileNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class ApplicationService {

    private final PlacementDriveRepository driveRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PlacementApplicationRepository applicationRepository;
    private final EligibilityService eligibilityService;

    public ApplicationService(
            PlacementDriveRepository driveRepository,
            StudentProfileRepository studentProfileRepository,
            PlacementApplicationRepository applicationRepository,
            EligibilityService eligibilityService
    ) {
        this.driveRepository = driveRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.applicationRepository = applicationRepository;
        this.eligibilityService = eligibilityService;
    }

    @Transactional(readOnly = true)
    public List<StudentDriveResponse> listAvailableDrives(
            Authentication authentication
    ) {
        StudentProfile student = findStudent(authentication.getName());
        Instant now = Instant.now();
        return driveRepository.findAvailable(now).stream()
                .map(drive -> {
                    EligibilityResult eligibility =
                            eligibilityService.evaluate(student, drive, now);
                    boolean alreadyApplied =
                            applicationRepository.existsByDriveIdAndStudentUserId(
                                    drive.getId(),
                                    student.getUserId()
                            );
                    return StudentDriveResponse.from(
                            drive,
                            eligibility,
                            reasons(eligibility),
                            alreadyApplied
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public StudentDriveResponse getDrive(
            Authentication authentication,
            Long driveId
    ) {
        StudentProfile student = findStudent(authentication.getName());
        PlacementDrive drive = findDrive(driveId);
        EligibilityResult eligibility =
                eligibilityService.evaluate(student, drive);
        boolean alreadyApplied =
                applicationRepository.existsByDriveIdAndStudentUserId(
                        driveId,
                        student.getUserId()
                );
        return StudentDriveResponse.from(
                drive,
                eligibility,
                reasons(eligibility),
                alreadyApplied
        );
    }

    @Transactional(readOnly = true)
    public EligibilityResponse getEligibility(
            Authentication authentication,
            Long driveId
    ) {
        StudentProfile student = findStudent(authentication.getName());
        PlacementDrive drive = findDrive(driveId);
        EligibilityResult eligibility =
                eligibilityService.evaluate(student, drive);
        return EligibilityResponse.from(
                drive,
                eligibility,
                reasons(eligibility)
        );
    }

    @Transactional
    public ApplicationResponse apply(
            Authentication authentication,
            Long driveId
    ) {
        StudentProfile student = findStudent(authentication.getName());
        PlacementDrive drive = findDrive(driveId);
        EligibilityResult eligibility =
                eligibilityService.evaluate(student, drive);
        if (!eligibility.eligible()) {
            throw new ApplicationExceptions.IneligibleException(
                    "Student is not eligible: "
                            + String.join(", ", reasons(eligibility))
            );
        }

        if (applicationRepository.existsByDriveIdAndStudentUserId(
                driveId,
                student.getUserId()
        )) {
            throw new ApplicationExceptions.DuplicateException(
                    "Application already exists"
            );
        }

        try {
            PlacementApplication application =
                    applicationRepository.saveAndFlush(
                            new PlacementApplication(drive, student)
                    );
            return ApplicationResponse.from(application);
        } catch (DataIntegrityViolationException exception) {
            throw new ApplicationExceptions.DuplicateException(
                    "Application already exists"
            );
        }
    }

    @Transactional(readOnly = true)
    public List<ApplicationListResponse> listApplications(
            Authentication authentication
    ) {
        StudentProfile student = findStudent(authentication.getName());
        return applicationRepository.findAllForStudent(student.getUserId())
                .stream()
                .map(ApplicationListResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ApplicationListResponse getApplication(
            Authentication authentication,
            Long applicationId
    ) {
        StudentProfile student = findStudent(authentication.getName());
        PlacementApplication application =
                applicationRepository.findOwnedApplication(
                                applicationId,
                                student.getUserId()
                        )
                        .orElseThrow(() ->
                                new ApplicationExceptions.NotFoundException(
                                        "Application not found"
                                ));
        return ApplicationListResponse.from(application);
    }

    private StudentProfile findStudent(String email) {
        return studentProfileRepository.findByUser_Email(email)
                .orElseThrow(StudentProfileNotFoundException::new);
    }

    private PlacementDrive findDrive(Long driveId) {
        return driveRepository.findById(driveId)
                .orElseThrow(() ->
                        new ApplicationExceptions.NotFoundException(
                                "Drive not found"
                        ));
    }

    private List<String> reasons(EligibilityResult result) {
        List<String> reasons = new ArrayList<>();
        if (!result.cgpaEligible()) {
            reasons.add("CGPA is below minimum");
        }
        if (!result.branchEligible()) {
            reasons.add("Branch is not allowed");
        }
        if (!result.backlogEligible()) {
            reasons.add("Backlogs exceed maximum");
        }
        if (!result.deadlineEligible()) {
            reasons.add("Application deadline has passed");
        }
        if (!result.companyActive()) {
            reasons.add("Company is inactive");
        }
        if (!result.driveActive()) {
            reasons.add("Drive is inactive");
        }
        if (!result.driveOpen()) {
            reasons.add("Drive is closed");
        }
        return reasons;
    }
}
