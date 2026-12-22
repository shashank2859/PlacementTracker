package com.placetrack.student;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class StudentExceptionHandler {

    @ExceptionHandler(StudentProfileNotFoundException.class)
    ResponseEntity<Map<String, String>> profileNotFound(
            StudentProfileNotFoundException exception
    ) {
        return error(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(ResumeNotFoundException.class)
    ResponseEntity<Map<String, String>> resumeNotFound(
            ResumeNotFoundException exception
    ) {
        return error(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(InvalidResumeException.class)
    ResponseEntity<Map<String, String>> invalidResume(
            InvalidResumeException exception
    ) {
        return error(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(ResumeStorageException.class)
    ResponseEntity<Map<String, String>> storageFailure(
            ResumeStorageException exception
    ) {
        return error(HttpStatus.INTERNAL_SERVER_ERROR, "Resume storage failed");
    }

    private ResponseEntity<Map<String, String>> error(
            HttpStatus status,
            String message
    ) {
        Map<String, String> body = new LinkedHashMap<>();
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        return ResponseEntity.status(status).body(body);
    }
}
