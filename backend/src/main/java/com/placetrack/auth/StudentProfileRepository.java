package com.placetrack.auth;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {

    boolean existsByUsn(String usn);

    java.util.Optional<StudentProfile> findByUser_Email(String email);

    @Query("""
            SELECT sp FROM StudentProfile sp
            JOIN FETCH sp.user
            WHERE (:name IS NULL OR LOWER(sp.fullName) LIKE LOWER(CONCAT('%', :name, '%')))
              AND (:usn IS NULL OR sp.usn = :usn)
              AND (:branch IS NULL OR sp.branch = :branch)
              AND (:minCgpa IS NULL OR sp.cgpa >= :minCgpa)
              AND (:maxCgpa IS NULL OR sp.cgpa <= :maxCgpa)
            ORDER BY sp.fullName, sp.usn
            """)
    List<StudentProfile> search(
            @Param("name") String name,
            @Param("usn") String usn,
            @Param("branch") StudentBranch branch,
            @Param("minCgpa") BigDecimal minCgpa,
            @Param("maxCgpa") BigDecimal maxCgpa
    );
}
