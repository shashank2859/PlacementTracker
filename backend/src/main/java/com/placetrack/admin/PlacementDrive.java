package com.placetrack.admin;

import com.placetrack.auth.StudentBranch;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "drives")
public class PlacementDrive {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, length = 120)
    private String role;

    @Column(name = "package_lpa", nullable = false, precision = 6, scale = 2)
    private BigDecimal packageLpa;

    @Column(name = "min_cgpa", nullable = false, precision = 4, scale = 2)
    private BigDecimal minimumCgpa;

    @Column(name = "max_backlogs", nullable = false)
    private int maximumBacklogs;

    @Column(nullable = false)
    private Instant deadline;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private DriveStatus status = DriveStatus.OPEN;

    @Column(nullable = false)
    private boolean active = true;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "drive_allowed_branches",
            joinColumns = @JoinColumn(name = "drive_id")
    )
    @Enumerated(EnumType.STRING)
    @Column(name = "branch", nullable = false, length = 30)
    private Set<StudentBranch> allowedBranches = new HashSet<>();

    protected PlacementDrive() {
    }

    public PlacementDrive(
            Company company,
            String title,
            String role,
            BigDecimal packageLpa,
            BigDecimal minimumCgpa,
            int maximumBacklogs,
            Instant deadline,
            Set<StudentBranch> allowedBranches
    ) {
        this.company = company;
        update(
                title,
                role,
                packageLpa,
                minimumCgpa,
                maximumBacklogs,
                deadline,
                allowedBranches
        );
    }

    public Long getId() {
        return id;
    }

    public Company getCompany() {
        return company;
    }

    public String getTitle() {
        return title;
    }

    public String getRole() {
        return role;
    }

    public BigDecimal getPackageLpa() {
        return packageLpa;
    }

    public BigDecimal getMinimumCgpa() {
        return minimumCgpa;
    }

    public int getMaximumBacklogs() {
        return maximumBacklogs;
    }

    public Instant getDeadline() {
        return deadline;
    }

    public DriveStatus getStatus() {
        return status;
    }

    public boolean isActive() {
        return active;
    }

    public Set<StudentBranch> getAllowedBranches() {
        return Set.copyOf(allowedBranches);
    }

    public void update(
            String title,
            String role,
            BigDecimal packageLpa,
            BigDecimal minimumCgpa,
            int maximumBacklogs,
            Instant deadline,
            Set<StudentBranch> allowedBranches
    ) {
        this.title = title;
        this.role = role;
        this.packageLpa = packageLpa;
        this.minimumCgpa = minimumCgpa;
        this.maximumBacklogs = maximumBacklogs;
        this.deadline = deadline;
        this.allowedBranches.clear();
        this.allowedBranches.addAll(allowedBranches);
    }

    public void assignCompany(Company company) {
        this.company = company;
    }

    public void open() {
        status = DriveStatus.OPEN;
    }

    public void close() {
        status = DriveStatus.CLOSED;
    }

    public void deactivate() {
        active = false;
    }
}
