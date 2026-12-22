package com.placetrack.auth;

public class UserNotFoundException extends RuntimeException {

    public UserNotFoundException(String email) {
        super("No account exists for email " + email);
    }
}
