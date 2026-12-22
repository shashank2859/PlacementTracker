package com.placetrack.student;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class StudentModuleIntegrationTest {

    private static final String TEST_SECRET =
            "phase3-test-secret-that-is-at-least-32-bytes-long";
    private static final Path UPLOAD_DIR;

    static {
        try {
            UPLOAD_DIR = Files.createTempDirectory("placetrack-phase3");
        } catch (Exception exception) {
            throw new ExceptionInInitializerError(exception);
        }
    }

    private static final String DB_URL = envOrDefault(
            "TEST_DB_URL",
            "jdbc:postgresql://localhost:5432/placetrack_test"
    );
    private static final String DB_USERNAME = envOrDefault(
            "TEST_DB_USERNAME",
            envOrDefault("DB_USERNAME", "postgres")
    );
    private static final String DB_PASSWORD = envOrDefault(
            "TEST_DB_PASSWORD",
            envOrDefault("DB_PASSWORD", "")
    );

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @DynamicPropertySource
    static void databaseProperties(DynamicPropertyRegistry registry) {
        Flyway.configure()
                .dataSource(DB_URL, DB_USERNAME, DB_PASSWORD)
                .cleanDisabled(false)
                .load()
                .clean();
        Flyway.configure()
                .dataSource(DB_URL, DB_USERNAME, DB_PASSWORD)
                .load()
                .migrate();

        registry.add("spring.datasource.url", () -> DB_URL);
        registry.add("spring.datasource.username", () -> DB_USERNAME);
        registry.add("spring.datasource.password", () -> DB_PASSWORD);
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "validate");
        registry.add("jwt.secret", () -> TEST_SECRET);
        registry.add("jwt.expiration-ms", () -> "3600000");
        registry.add("upload.dir", UPLOAD_DIR::toString);
        registry.add("bootstrap.seed.enabled", () -> "true");
        registry.add("bootstrap.seed.admin.email",
                () -> "phase3.seed.admin@example.test");
        registry.add("bootstrap.seed.admin.password",
                () -> "seed-admin-password");
        registry.add("bootstrap.seed.recruiter.email",
                () -> "phase3.seed.recruiter@example.test");
        registry.add("bootstrap.seed.recruiter.password",
                () -> "seed-recruiter-password");
    }

    @AfterAll
    static void cleanupUploadDirectory() throws Exception {
        if (Files.exists(UPLOAD_DIR)) {
            try (var paths = Files.walk(UPLOAD_DIR)) {
                paths.sorted((left, right) -> right.compareTo(left))
                        .forEach(path -> {
                            try {
                                Files.deleteIfExists(path);
                            } catch (Exception exception) {
                                throw new IllegalStateException(
                                        "Could not clean test upload directory",
                                        exception
                                );
                            }
                        });
            }
        }
    }

    @Test
    void studentCanReadAndUpdateOwnProfile() throws Exception {
        String token = registerStudent(
                "phase3.profile@example.test",
                "PH3PROFILE",
                "Profile Student"
        );

        mockMvc.perform(get("/api/v1/students/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("phase3.profile@example.test"))
                .andExpect(jsonPath("$.fullName").value("Profile Student"))
                .andExpect(jsonPath("$.usn").value("PH3PROFILE"))
                .andExpect(jsonPath("$.branch").value("CSE"))
                .andExpect(jsonPath("$.cgpa").value(0))
                .andExpect(jsonPath("$.backlogs").value(0))
                .andExpect(jsonPath("$.hasResume").value(false));

        mockMvc.perform(put("/api/v1/students/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Updated Profile",
                                  "branch": "ISE",
                                  "cgpa": 8.75,
                                  "backlogs": 1,
                                  "phone": "9876543210"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Updated Profile"))
                .andExpect(jsonPath("$.branch").value("ISE"))
                .andExpect(jsonPath("$.cgpa").value(8.75))
                .andExpect(jsonPath("$.backlogs").value(1))
                .andExpect(jsonPath("$.phone").value("9876543210"));

        String secondToken = registerStudent(
                "phase3.second@example.test",
                "PH3SECOND",
                "Second Student"
        );

        mockMvc.perform(get("/api/v1/students/me")
                        .header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("phase3.second@example.test"))
                .andExpect(jsonPath("$.fullName").value("Second Student"))
                .andExpect(jsonPath("$.cgpa").value(0));
    }

    @Test
    void uploadDownloadAndDeleteResumeUseDatabaseReferenceAndFilesystem() throws Exception {
        String token = registerStudent(
                "phase3.resume@example.test",
                "PH3RESUME",
                "Resume Student"
        );
        MockMultipartFile resume = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "%PDF-1.7\nresume-data".getBytes()
        );

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(resume)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        String fileReference = jdbcTemplate.queryForObject(
                """
                SELECT sp.resume_path
                FROM student_profiles sp
                JOIN users u ON u.id = sp.user_id
                WHERE u.email = ?
                """,
                String.class,
                "phase3.resume@example.test"
        );
        assertTrue(fileReference.endsWith(".pdf"));
        assertTrue(Files.isRegularFile(UPLOAD_DIR.resolve(fileReference)));

        mockMvc.perform(get("/api/v1/students/me/resume")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().contentType("application/pdf"))
                .andExpect(content().bytes("%PDF-1.7\nresume-data".getBytes()));

        mockMvc.perform(delete("/api/v1/students/me/resume")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        assertFalse(Files.exists(UPLOAD_DIR.resolve(fileReference)));
        String resumePath = jdbcTemplate.queryForObject(
                """
                SELECT sp.resume_path
                FROM student_profiles sp
                JOIN users u ON u.id = sp.user_id
                WHERE u.email = ?
                """,
                String.class,
                "phase3.resume@example.test"
        );
        assertNull(resumePath);
    }

    @Test
    void invalidPdfIsRejected() throws Exception {
        String token = registerStudent(
                "phase3.invalid@example.test",
                "PH3INVALID",
                "Invalid Resume"
        );
        MockMultipartFile invalidResume = new MockMultipartFile(
                "file",
                "resume.pdf",
                "application/pdf",
                "not-a-pdf".getBytes()
        );

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(invalidResume)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Bad Request"));
    }

    @Test
    void missingResumeReturnsNotFound() throws Exception {
        String token = registerStudent(
                "phase3.missing@example.test",
                "PH3MISSING",
                "Missing Resume"
        );

        mockMvc.perform(get("/api/v1/students/me/resume")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));
    }

    @Test
    void unauthenticatedStudentApiReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/students/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void recruiterCannotUseStudentApi() throws Exception {
        String token = registerRecruiter();

        mockMvc.perform(get("/api/v1/students/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void exactlyTwoMegabytePdfIsAccepted() throws Exception {
        String token = registerStudent(
                "phase3.exact-size@example.test",
                "PH3EXACTSIZE",
                "Exact Size"
        );
        byte[] pdf = pdfBytes(2 * 1024 * 1024);

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(pdfFile("exact.pdf", pdf))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
    }

    @Test
    void pdfExceedingTwoMegabytesIsRejected() throws Exception {
        String token = registerStudent(
                "phase3.over-size@example.test",
                "PH3OVERSIZE",
                "Over Size"
        );
        byte[] pdf = pdfBytes(2 * 1024 * 1024 + 1);

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(pdfFile("oversized.pdf", pdf))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Resume exceeds 2 MB"));
    }

    @Test
    void resumeReplacementSucceedsAndDeletesPreviousFile() throws Exception {
        String email = "phase3.replacement@example.test";
        String token = registerStudent(
                email,
                "PH3REPLACEMENT",
                "Replacement Student"
        );

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(pdfFile("first.pdf", "%PDF-first".getBytes()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        String oldReference = resumeReference(email);

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(pdfFile("second.pdf", "%PDF-second".getBytes()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        String newReference = resumeReference(email);

        assertNotEquals(oldReference, newReference);
        assertFalse(Files.exists(UPLOAD_DIR.resolve(oldReference)));
        assertTrue(Files.isRegularFile(UPLOAD_DIR.resolve(newReference)));
        mockMvc.perform(get("/api/v1/students/me/resume")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().bytes("%PDF-second".getBytes()));
    }

    @Test
    void failedReplacementPreservesPreviousResumeAndReference() throws Exception {
        String email = "phase3.failed-replacement@example.test";
        String token = registerStudent(
                email,
                "PH3FAILEDREPLACEMENT",
                "Failed Replacement"
        );

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(pdfFile("previous.pdf", "%PDF-previous".getBytes()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        String previousReference = resumeReference(email);

        MockMultipartFile invalid = new MockMultipartFile(
                "file",
                "invalid.pdf",
                "application/pdf",
                "not-a-pdf".getBytes()
        );
        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(invalid)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isBadRequest());

        assertTrue(Files.isRegularFile(UPLOAD_DIR.resolve(previousReference)));
        assertTrue(previousReference.equals(resumeReference(email)));
        mockMvc.perform(get("/api/v1/students/me/resume")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().bytes("%PDF-previous".getBytes()));
    }

    @Test
    void studentCannotAccessAnotherStudentsResume() throws Exception {
        String firstToken = registerStudent(
                "phase3.first-owner@example.test",
                "PH3FIRSTOWNER",
                "First Owner"
        );
        String secondToken = registerStudent(
                "phase3.second-owner@example.test",
                "PH3SECONDOWNER",
                "Second Owner"
        );

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(pdfFile("owner.pdf", "%PDF-owner".getBytes()))
                        .header("Authorization", "Bearer " + firstToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/students/me/resume")
                        .header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/students/me")
                        .header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("phase3.second-owner@example.test"))
                .andExpect(jsonPath("$.fullName").value("Second Owner"))
                .andExpect(jsonPath("$.hasResume").value(false));
    }

    @Test
    void dashboardReturnsAuthenticatedStudentAndResumeStatus() throws Exception {
        String email = "phase3.dashboard@example.test";
        String token = registerStudent(
                email,
                "PH3DASHBOARD",
                "Dashboard Student"
        );

        mockMvc.perform(get("/api/v1/students/me/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.fullName").value("Dashboard Student"))
                .andExpect(jsonPath("$.usn").value("PH3DASHBOARD"))
                .andExpect(jsonPath("$.branch").value("CSE"))
                .andExpect(jsonPath("$.resumeUploaded").value(false));

        mockMvc.perform(multipart("/api/v1/students/me/resume")
                        .file(pdfFile("dashboard.pdf", "%PDF-dashboard".getBytes()))
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/students/me/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resumeUploaded").value(true));
    }

    private String resumeReference(String email) {
        return jdbcTemplate.queryForObject(
                """
                SELECT sp.resume_path
                FROM student_profiles sp
                JOIN users u ON u.id = sp.user_id
                WHERE u.email = ?
                """,
                String.class,
                email
        );
    }

    private static MockMultipartFile pdfFile(String name, byte[] content) {
        return new MockMultipartFile(
                "file",
                name,
                "application/pdf",
                content
        );
    }

    private static byte[] pdfBytes(int size) {
        byte[] bytes = new byte[size];
        bytes[0] = '%';
        bytes[1] = 'P';
        bytes[2] = 'D';
        bytes[3] = 'F';
        for (int index = 4; index < size; index++) {
            bytes[index] = 'A';
        }
        return bytes;
    }

    private String registerStudent(
            String email,
            String usn,
            String fullName
    ) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "correct-password",
                                  "role": "ADMIN",
                                  "fullName": "%s",
                                  "usn": "%s",
                                  "branch": "CSE"
                                }
                                """.formatted(email, fullName, usn)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("STUDENT"))
                .andReturn();

        JsonNode json = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );
        return json.get("token").asText();
    }

    private String registerRecruiter() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "phase3.seed.recruiter@example.test",
                                  "password": "seed-recruiter-password"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("RECRUITER"))
                .andReturn();

        JsonNode json = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );
        return json.get("token").asText();
    }

    private static String envOrDefault(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
