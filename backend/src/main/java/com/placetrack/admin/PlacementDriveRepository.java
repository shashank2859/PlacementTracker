package com.placetrack.admin;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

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

    @Query("""
            SELECT DISTINCT drive FROM PlacementDrive drive
            JOIN FETCH drive.company company
            LEFT JOIN FETCH drive.allowedBranches
            WHERE company.id = :companyId
            ORDER BY drive.deadline, drive.id
            """)
    List<PlacementDrive> findByCompanyId(
            @Param("companyId") Long companyId
    );

    @Query("""
            SELECT drive FROM PlacementDrive drive
            JOIN FETCH drive.company company
            WHERE drive.id = :driveId
              AND company.id = :companyId
            """)
    Optional<PlacementDrive> findByIdAndCompanyId(
            @Param("driveId") Long driveId,
            @Param("companyId") Long companyId
    );
}
