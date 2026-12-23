package com.placetrack.recruiter;

public class RecruiterProfileNotFoundException extends RuntimeException {

    public RecruiterProfileNotFoundException() {
        super("Recruiter profile not found");
    }
}
