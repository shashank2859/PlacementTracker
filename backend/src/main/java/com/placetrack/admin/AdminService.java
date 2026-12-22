package com.placetrack.admin;

import com.placetrack.auth.StudentBranch;
import com.placetrack.auth.StudentProfile;
import com.placetrack.auth.StudentProfileRepository;
import com.placetrack.auth.User;
import com.placetrack.auth.UserRepository;
import com.placetrack.auth.UserRole;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
public class AdminService {

    private final CompanyRepository companyRepository;
    private final RecruiterProfileRepository recruiterRepository;
    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final PlacementDriveRepository driveRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            CompanyRepository companyRepository,
            RecruiterProfileRepository recruiterRepository,
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            PlacementDriveRepository driveRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.companyRepository = companyRepository;
        this.recruiterRepository = recruiterRepository;
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.driveRepository = driveRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public CompanyResponse createCompany(CompanyRequest request) {
        String name = request.name().trim();
        if (companyRepository.existsByNameIgnoreCase(name)) {
            throw new AdminExceptions.DuplicateException(
                    "Company already exists"
            );
        }
        Company company = new Company(
                name,
                blankToNull(request.website()),
                blankToNull(request.description())
        );
        return CompanyResponse.from(companyRepository.save(company));
    }

    @Transactional(readOnly = true)
    public List<CompanyResponse> listCompanies() {
        return companyRepository.findAll().stream()
                .map(CompanyResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CompanyResponse getCompany(Long id) {
        return CompanyResponse.from(findCompany(id));
    }

    @Transactional
    public CompanyResponse updateCompany(Long id, CompanyRequest request) {
        Company company = findCompany(id);
        String name = request.name().trim();
        companyRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new AdminExceptions.DuplicateException(
                            "Company already exists"
                    );
                });
        company.update(
                name,
                blankToNull(request.website()),
                blankToNull(request.description())
        );
        return CompanyResponse.from(companyRepository.save(company));
    }

    @Transactional
    public void deactivateCompany(Long id) {
        Company company = findCompany(id);
        company.deactivate();
        companyRepository.save(company);
    }

    @Transactional
    public RecruiterResponse createRecruiter(RecruiterRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new AdminExceptions.DuplicateException(
                    "Recruiter email already exists"
            );
        }

        Company company = findActiveCompany(request.companyId());
        User user = new User(
                email,
                passwordEncoder.encode(request.password()),
                UserRole.RECRUITER
        );
        User savedUser = userRepository.save(user);
        RecruiterProfile profile = recruiterRepository.save(
                new RecruiterProfile(savedUser, company)
        );
        return RecruiterResponse.from(profile);
    }

    @Transactional(readOnly = true)
    public List<RecruiterResponse> listRecruiters() {
        return recruiterRepository.findAll().stream()
                .map(RecruiterResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public RecruiterResponse getRecruiter(Long id) {
        return RecruiterResponse.from(findRecruiter(id));
    }

    @Transactional
    public RecruiterResponse updateRecruiter(
            Long id,
            RecruiterUpdateRequest request
    ) {
        RecruiterProfile profile = findRecruiter(id);
        Company company = findActiveCompany(request.companyId());
        profile.assignCompany(company);
        profile.getUser().setEnabled(request.enabled());
        profile.getUser().setRole(UserRole.RECRUITER);
        return RecruiterResponse.from(recruiterRepository.save(profile));
    }

    @Transactional
    public void deactivateRecruiter(Long id) {
        RecruiterProfile profile = findRecruiter(id);
        profile.getUser().setEnabled(false);
        recruiterRepository.save(profile);
    }

    @Transactional(readOnly = true)
    public List<StudentAdminResponse> searchStudents(
            String name,
            String usn,
            StudentBranch branch,
            BigDecimal minCgpa,
            BigDecimal maxCgpa
    ) {
        if (minCgpa != null && maxCgpa != null
                && minCgpa.compareTo(maxCgpa) > 0) {
            throw new AdminExceptions.ValidationException(
                    "Minimum CGPA cannot exceed maximum CGPA"
            );
        }
        return studentProfileRepository.search(
                        blankToNull(name),
                        normalizeUsn(usn),
                        branch,
                        minCgpa,
                        maxCgpa
                ).stream()
                .map(StudentAdminResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public StudentAdminResponse getStudent(Long id) {
        StudentProfile profile = studentProfileRepository.findById(id)
                .orElseThrow(() -> new AdminExceptions.NotFoundException(
                        "Student not found"
                ));
        return StudentAdminResponse.from(profile);
    }

    @Transactional
    public DriveResponse createDrive(DriveRequest request) {
        validateDrive(request);
        PlacementDrive drive = new PlacementDrive(
                findCompany(request.companyId()),
                request.title().trim(),
                request.role().trim(),
                request.packageLpa(),
                request.minimumCgpa(),
                request.maximumBacklogs(),
                request.deadline(),
                request.allowedBranches()
        );
        return DriveResponse.from(driveRepository.save(drive));
    }

    @Transactional(readOnly = true)
    public List<DriveResponse> listDrives() {
        return driveRepository.findAll().stream()
                .map(DriveResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public DriveResponse getDrive(Long id) {
        return DriveResponse.from(findDrive(id));
    }

    @Transactional
    public DriveResponse updateDrive(Long id, DriveRequest request) {
        validateDrive(request);
        PlacementDrive drive = findDrive(id);
        drive.assignCompany(findCompany(request.companyId()));
        drive.update(
                request.title().trim(),
                request.role().trim(),
                request.packageLpa(),
                request.minimumCgpa(),
                request.maximumBacklogs(),
                request.deadline(),
                request.allowedBranches()
        );
        return DriveResponse.from(driveRepository.save(drive));
    }

    @Transactional
    public void deactivateDrive(Long id) {
        PlacementDrive drive = findDrive(id);
        drive.deactivate();
        driveRepository.save(drive);
    }

    @Transactional
    public DriveResponse openDrive(Long id) {
        PlacementDrive drive = findDrive(id);
        if (!drive.isActive()) {
            throw new AdminExceptions.ValidationException(
                    "Inactive drive cannot be opened"
            );
        }
        drive.open();
        return DriveResponse.from(driveRepository.save(drive));
    }

    @Transactional
    public DriveResponse closeDrive(Long id) {
        PlacementDrive drive = findDrive(id);
        drive.close();
        return DriveResponse.from(driveRepository.save(drive));
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse dashboard() {
        return new AdminDashboardResponse(
                studentProfileRepository.count(),
                companyRepository.count(),
                recruiterRepository.count(),
                driveRepository.count(),
                driveRepository.countByActiveTrueAndStatus(DriveStatus.OPEN)
        );
    }

    private Company findCompany(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new AdminExceptions.NotFoundException(
                        "Company not found"
                ));
    }

    private Company findActiveCompany(Long id) {
        Company company = findCompany(id);
        if (!company.isActive()) {
            throw new AdminExceptions.DuplicateException(
                    "Inactive company cannot be assigned"
            );
        }
        return company;
    }

    private RecruiterProfile findRecruiter(Long id) {
        return recruiterRepository.findById(id)
                .orElseThrow(() -> new AdminExceptions.NotFoundException(
                        "Recruiter not found"
                ));
    }

    private PlacementDrive findDrive(Long id) {
        return driveRepository.findById(id)
                .orElseThrow(() -> new AdminExceptions.NotFoundException(
                        "Drive not found"
                ));
    }

    private void validateDrive(DriveRequest request) {
        if (request.deadline().isBefore(Instant.now())) {
            throw new AdminExceptions.ValidationException(
                    "Drive deadline must be in the future"
            );
        }
        if (!findCompany(request.companyId()).isActive()) {
            throw new AdminExceptions.ValidationException(
                    "Inactive company cannot be used"
            );
        }
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeUsn(String usn) {
        String normalized = blankToNull(usn);
        return normalized == null
                ? null
                : normalized.toUpperCase(Locale.ROOT);
    }

    private String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
