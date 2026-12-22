package com.placetrack.student;

import com.placetrack.auth.StudentProfile;
import com.placetrack.auth.StudentProfileRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.net.MalformedURLException;
import java.nio.file.Path;

@Service
public class StudentService {

    private final StudentProfileRepository studentProfileRepository;
    private final ResumeStorageService resumeStorageService;

    public StudentService(
            StudentProfileRepository studentProfileRepository,
            ResumeStorageService resumeStorageService
    ) {
        this.studentProfileRepository = studentProfileRepository;
        this.resumeStorageService = resumeStorageService;
    }

    @Transactional(readOnly = true)
    public StudentProfileResponse getProfile(Authentication authentication) {
        return StudentProfileResponse.from(findProfile(authentication.getName()));
    }

    @Transactional(readOnly = true)
    public StudentDashboardResponse getDashboard(Authentication authentication) {
        return StudentDashboardResponse.from(findProfile(authentication.getName()));
    }

    @Transactional
    public StudentProfileResponse updateProfile(
            Authentication authentication,
            UpdateStudentProfileRequest request
    ) {
        StudentProfile profile = findProfile(authentication.getName());
        profile.update(
                request.fullName().trim(),
                request.branch(),
                request.cgpa(),
                request.backlogs(),
                request.phone() == null ? null : request.phone().trim()
        );
        return StudentProfileResponse.from(studentProfileRepository.save(profile));
    }

    @Transactional
    public void uploadResume(Authentication authentication, MultipartFile file) {
        StudentProfile profile = findProfile(authentication.getName());
        String oldReference = profile.getResumePath();
        String newReference = resumeStorageService.store(file);

        try {
            profile.setResumePath(newReference);
            studentProfileRepository.save(profile);
        } catch (RuntimeException exception) {
            resumeStorageService.delete(newReference);
            throw exception;
        }

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        if (oldReference != null) {
                            resumeStorageService.delete(oldReference);
                        }
                    }

                    @Override
                    public void afterCompletion(int status) {
                        if (status != STATUS_COMMITTED) {
                            resumeStorageService.delete(newReference);
                        }
                    }
                }
        );
    }

    public Resource downloadResume(Authentication authentication) {
        StudentProfile profile = findProfile(authentication.getName());
        if (profile.getResumePath() == null) {
            throw new ResumeNotFoundException();
        }

        Path path = resumeStorageService.load(profile.getResumePath());
        try {
            return new UrlResource(path.toUri());
        } catch (MalformedURLException exception) {
            throw new ResumeStorageException("Could not load resume", exception);
        }
    }

    @Transactional
    public void deleteResume(Authentication authentication) {
        StudentProfile profile = findProfile(authentication.getName());
        if (profile.getResumePath() == null) {
            throw new ResumeNotFoundException();
        }

        String fileReference = profile.getResumePath();
        profile.setResumePath(null);
        studentProfileRepository.save(profile);
        resumeStorageService.delete(fileReference);
    }

    private StudentProfile findProfile(String email) {
        return studentProfileRepository.findByUser_Email(email)
                .orElseThrow(StudentProfileNotFoundException::new);
    }
}
