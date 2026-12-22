package com.placetrack.application;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class ApplicationExceptionHandler {

    @ExceptionHandler(ApplicationExceptions.NotFoundException.class)
    ResponseEntity<Map<String, String>> notFound(
            ApplicationExceptions.NotFoundException exception
    ) {
        return error(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(ApplicationExceptions.DuplicateException.class)
    ResponseEntity<Map<String, String>> duplicate(
            ApplicationExceptions.DuplicateException exception
    ) {
        return error(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(ApplicationExceptions.IneligibleException.class)
    ResponseEntity<Map<String, String>> ineligible(
            ApplicationExceptions.IneligibleException exception
    ) {
        return error(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Map<String, String>> integrity(
            DataIntegrityViolationException exception
    ) {
        return error(HttpStatus.CONFLICT, "Application already exists");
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
