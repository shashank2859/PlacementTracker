package com.placetrack.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;

@Entity
@Table(name = "student_profiles")
public class StudentProfile {

    @Id
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(nullable = false, unique = true, length = 30)
    private String usn;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StudentBranch branch;

    @Column(nullable = false, precision = 4, scale = 2)
    private BigDecimal cgpa = BigDecimal.ZERO;

    @Column(nullable = false)
    private int backlogs;

    @Column(length = 20)
    private String phone;

    @Column(name = "resume_path", length = 500)
    private String resumePath;

    protected StudentProfile() {
    }

    public StudentProfile(
            User user,
            String fullName,
            String usn,
            StudentBranch branch
    ) {
        this.user = user;
        this.fullName = fullName;
        this.usn = usn;
        this.branch = branch;
    }

    public Long getUserId() {
        return userId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getUsn() {
        return usn;
    }

    public String getUserEmail() {
        return user.getEmail();
    }

    public StudentBranch getBranch() {
        return branch;
    }

    public BigDecimal getCgpa() {
        return cgpa;
    }

    public int getBacklogs() {
        return backlogs;
    }

    public String getPhone() {
        return phone;
    }

    public String getResumePath() {
        return resumePath;
    }

    public void update(
            String fullName,
            StudentBranch branch,
            BigDecimal cgpa,
            int backlogs,
            String phone
    ) {
        this.fullName = fullName;
        this.branch = branch;
        this.cgpa = cgpa;
        this.backlogs = backlogs;
        this.phone = phone;
    }

    public void setResumePath(String resumePath) {
        this.resumePath = resumePath;
    }
}
