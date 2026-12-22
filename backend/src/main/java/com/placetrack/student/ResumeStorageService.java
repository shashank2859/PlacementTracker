package com.placetrack.student;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class ResumeStorageService {

    private static final long MAX_RESUME_BYTES = 2 * 1024 * 1024;

    private final Path uploadDir;

    public ResumeStorageService(@Value("${upload.dir}") String uploadDir) {
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    public String store(MultipartFile file) {
        validate(file);

        try {
            Files.createDirectories(uploadDir);
            String fileName = UUID.randomUUID() + ".pdf";
            Path destination = uploadDir.resolve(fileName);
            Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
            return fileName;
        } catch (IOException exception) {
            throw new ResumeStorageException("Could not store resume", exception);
        }
    }

    public Path load(String fileReference) {
        Path path = uploadDir.resolve(fileReference).normalize();
        if (!path.startsWith(uploadDir) || !Files.isRegularFile(path)) {
            throw new ResumeNotFoundException();
        }
        return path;
    }

    public void delete(String fileReference) {
        Path path = uploadDir.resolve(fileReference).normalize();
        if (!path.startsWith(uploadDir)) {
            throw new ResumeStorageException(
                    "Invalid resume file reference",
                    new IllegalArgumentException(fileReference)
            );
        }

        try {
            Files.deleteIfExists(path);
        } catch (IOException exception) {
            throw new ResumeStorageException("Could not delete resume", exception);
        }
    }

    private void validate(MultipartFile file) {
        if (file.isEmpty()) {
            throw new InvalidResumeException("Resume must not be empty");
        }
        if (file.getSize() > MAX_RESUME_BYTES) {
            throw new InvalidResumeException("Resume exceeds 2 MB");
        }
        if (!"application/pdf".equalsIgnoreCase(file.getContentType())
                || file.getOriginalFilename() == null
                || !file.getOriginalFilename().toLowerCase().endsWith(".pdf")) {
            throw new InvalidResumeException("Resume must be a PDF");
        }

        try {
            byte[] header = file.getInputStream().readNBytes(4);
            if (header.length != 4
                    || header[0] != '%' || header[1] != 'P'
                    || header[2] != 'D' || header[3] != 'F') {
                throw new InvalidResumeException("Resume must contain PDF data");
            }
        } catch (IOException exception) {
            throw new ResumeStorageException("Could not read resume", exception);
        }
    }
}
