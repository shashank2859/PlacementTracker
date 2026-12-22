package com.placetrack.student;

public class StudentProfileNotFoundException extends RuntimeException {

    public StudentProfileNotFoundException() {
        super("Student profile not found");
    }
}
