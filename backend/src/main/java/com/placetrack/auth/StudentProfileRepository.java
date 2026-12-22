package com.placetrack.auth;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    boolean existsByUsn(String usn);

    java.util.Optional<StudentProfile> findByUser_Email(String email);
}
