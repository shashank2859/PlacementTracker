package com.placetrack.recruiter;

public class RecruiterApplicationNotFoundException extends RuntimeException {

    public RecruiterApplicationNotFoundException() {
        super("Application not found");
    }
}
