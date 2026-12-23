package com.placetrack.recruiter;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class RecruiterExceptionHandler {

    @ExceptionHandler(RecruiterProfileNotFoundException.class)
    ResponseEntity<Map<String, String>> profileNotFound(
            RecruiterProfileNotFoundException exception
    ) {
        Map<String, String> body = new LinkedHashMap<>();
        body.put("error", HttpStatus.NOT_FOUND.getReasonPhrase());
        body.put("message", exception.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    @ExceptionHandler(RecruiterDriveNotFoundException.class)
    ResponseEntity<Map<String, String>> driveNotFound(
            RecruiterDriveNotFoundException exception
    ) {
        Map<String, String> body = new LinkedHashMap<>();
        body.put("error", HttpStatus.NOT_FOUND.getReasonPhrase());
        body.put("message", exception.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    @ExceptionHandler(RecruiterApplicationNotFoundException.class)
    ResponseEntity<Map<String, String>> applicationNotFound(
            RecruiterApplicationNotFoundException exception
    ) {
        Map<String, String> body = new LinkedHashMap<>();
        body.put("error", HttpStatus.NOT_FOUND.getReasonPhrase());
        body.put("message", exception.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }
}
