package com.placetrack.admin;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class AdminExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(AdminExceptionHandler.class);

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

    @ExceptionHandler(DataAccessException.class)
    ResponseEntity<Map<String, String>> dataAccess(DataAccessException exception) {
        log.error("Admin data access failed", exception);
        return error(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Unable to process the administration request"
        );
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
