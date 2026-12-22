package com.placetrack.auth;

public class DuplicateUsnException extends RuntimeException {

    public DuplicateUsnException(String usn) {
        super("A student profile with USN " + usn + " already exists");
    }
}
