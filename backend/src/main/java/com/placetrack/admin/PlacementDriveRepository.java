package com.placetrack.admin;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PlacementDriveRepository extends JpaRepository<PlacementDrive, Long> {

    long countByActiveTrueAndStatus(DriveStatus status);
}
