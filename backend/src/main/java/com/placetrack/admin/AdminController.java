package com.placetrack.admin;

import com.placetrack.auth.StudentBranch;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/companies")
    public ResponseEntity<CompanyResponse> createCompany(
            @Valid @RequestBody CompanyRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createCompany(request));
    }

    @GetMapping("/companies")
    public List<CompanyResponse> listCompanies() {
        return adminService.listCompanies();
    }

    @GetMapping("/companies/{id}")
    public CompanyResponse getCompany(@PathVariable Long id) {
        return adminService.getCompany(id);
    }

    @PutMapping("/companies/{id}")
    public CompanyResponse updateCompany(
            @PathVariable Long id,
            @Valid @RequestBody CompanyRequest request
    ) {
        return adminService.updateCompany(id, request);
    }

    @DeleteMapping("/companies/{id}")
    public ResponseEntity<Void> deactivateCompany(@PathVariable Long id) {
        adminService.deactivateCompany(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/recruiters")
    public ResponseEntity<RecruiterResponse> createRecruiter(
            @Valid @RequestBody RecruiterRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createRecruiter(request));
    }

    @GetMapping("/recruiters")
    public List<RecruiterResponse> listRecruiters() {
        return adminService.listRecruiters();
    }

    @GetMapping("/recruiters/{id}")
    public RecruiterResponse getRecruiter(@PathVariable Long id) {
        return adminService.getRecruiter(id);
    }

    @PutMapping("/recruiters/{id}")
    public RecruiterResponse updateRecruiter(
            @PathVariable Long id,
            @Valid @RequestBody RecruiterUpdateRequest request
    ) {
        return adminService.updateRecruiter(id, request);
    }

    @DeleteMapping("/recruiters/{id}")
    public ResponseEntity<Void> deactivateRecruiter(@PathVariable Long id) {
        adminService.deactivateRecruiter(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/students")
    public List<StudentAdminResponse> searchStudents(
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String usn,
            @RequestParam(required = false) StudentBranch branch,
            @RequestParam(required = false) BigDecimal minCgpa,
            @RequestParam(required = false) BigDecimal maxCgpa
    ) {
        return adminService.searchStudents(
                name,
                usn,
                branch,
                minCgpa,
                maxCgpa
        );
    }

    @GetMapping("/students/{id}")
    public StudentAdminResponse getStudent(@PathVariable Long id) {
        return adminService.getStudent(id);
    }

    @PostMapping("/drives")
    public ResponseEntity<DriveResponse> createDrive(
            @Valid @RequestBody DriveRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createDrive(request));
    }

    @GetMapping("/drives")
    public List<DriveResponse> listDrives() {
        return adminService.listDrives();
    }

    @GetMapping("/drives/{id}")
    public DriveResponse getDrive(@PathVariable Long id) {
        return adminService.getDrive(id);
    }

    @PutMapping("/drives/{id}")
    public DriveResponse updateDrive(
            @PathVariable Long id,
            @Valid @RequestBody DriveRequest request
    ) {
        return adminService.updateDrive(id, request);
    }

    @DeleteMapping("/drives/{id}")
    public ResponseEntity<Void> deactivateDrive(@PathVariable Long id) {
        adminService.deactivateDrive(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/drives/{id}/open")
    public DriveResponse openDrive(@PathVariable Long id) {
        return adminService.openDrive(id);
    }

    @PostMapping("/drives/{id}/close")
    public DriveResponse closeDrive(@PathVariable Long id) {
        return adminService.closeDrive(id);
    }

    @GetMapping("/dashboard")
    public AdminDashboardResponse dashboard() {
        return adminService.dashboard();
    }
}
