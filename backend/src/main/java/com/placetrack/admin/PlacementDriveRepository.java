package com.placetrack.admin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface PlacementDriveRepository extends JpaRepository<PlacementDrive, Long> {

    long countByActiveTrueAndStatus(DriveStatus status);

    @Query("""
            SELECT drive FROM PlacementDrive drive
            JOIN FETCH drive.company company
            WHERE drive.active = true
              AND drive.status = com.placetrack.admin.DriveStatus.OPEN
              AND drive.deadline > :now
              AND company.active = true
            ORDER BY drive.deadline, drive.id
            """)
    List<PlacementDrive> findAvailable(
            @Param("now") Instant now
    );
}
