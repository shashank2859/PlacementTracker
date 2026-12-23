package com.placetrack.recruiter;

public class RecruiterDriveNotFoundException extends RuntimeException {

    public RecruiterDriveNotFoundException() {
        super("Drive not found");
    }
}
