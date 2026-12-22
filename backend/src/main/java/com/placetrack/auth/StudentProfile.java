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

    public StudentBranch getBranch() {
        return branch;
    }
}
