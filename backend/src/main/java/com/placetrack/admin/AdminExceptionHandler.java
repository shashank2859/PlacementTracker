package com.placetrack.admin;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class AdminExceptionHandler {

    @ExceptionHandler(AdminExceptions.NotFoundException.class)
    ResponseEntity<Map<String, String>> notFound(
            AdminExceptions.NotFoundException exception
    ) {
        return error(HttpStatus.NOT_FOUND, exception.getMessage());
    }

    @ExceptionHandler(AdminExceptions.DuplicateException.class)
    ResponseEntity<Map<String, String>> duplicate(
            AdminExceptions.DuplicateException exception
    ) {
        return error(HttpStatus.CONFLICT, exception.getMessage());
    }

    @ExceptionHandler(AdminExceptions.ValidationException.class)
    ResponseEntity<Map<String, String>> validation(
            AdminExceptions.ValidationException exception
    ) {
        return error(HttpStatus.BAD_REQUEST, exception.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Map<String, String>> integrity(
            DataIntegrityViolationException exception
    ) {
        return error(HttpStatus.CONFLICT, "Record conflicts with existing data");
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
