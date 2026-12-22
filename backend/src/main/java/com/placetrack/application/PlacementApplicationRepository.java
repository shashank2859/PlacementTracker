package com.placetrack.application;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PlacementApplicationRepository
        extends JpaRepository<PlacementApplication, Long> {

    boolean existsByDriveIdAndStudentUserId(Long driveId, Long studentId);

    @Query("""
            SELECT application FROM PlacementApplication application
            JOIN FETCH application.drive drive
            JOIN FETCH drive.company
            WHERE application.student.userId = :studentId
            ORDER BY application.appliedAt DESC
            """)
    List<PlacementApplication> findAllForStudent(
            @Param("studentId") Long studentId
    );

    @Query("""
            SELECT application FROM PlacementApplication application
            JOIN FETCH application.drive drive
            JOIN FETCH drive.company
            WHERE application.id = :applicationId
              AND application.student.userId = :studentId
            """)
    Optional<PlacementApplication> findOwnedApplication(
            @Param("applicationId") Long applicationId,
            @Param("studentId") Long studentId
    );
}
