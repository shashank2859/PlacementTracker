package com.placetrack.application;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApplicationModuleIntegrationTest {

    private static final String TEST_SECRET =
            "phase5-test-secret-that-is-at-least-32-bytes-long";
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
        registry.add("bootstrap.seed.enabled", () -> "true");
        registry.add("bootstrap.seed.admin.email",
                () -> "phase5.seed.admin@example.test");
        registry.add("bootstrap.seed.admin.password",
                () -> "seed-admin-password");
        registry.add("bootstrap.seed.recruiter.email",
                () -> "phase5.seed.recruiter@example.test");
        registry.add("bootstrap.seed.recruiter.password",
                () -> "seed-recruiter-password");
    }

    @Test
    void studentViewsOnlyAvailableDrives() throws Exception {
        String studentToken = registerStudent(
                "phase5.available@example.test",
                "PH5AVAILABLE",
                "Available Student"
        );
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Available Company");
        long availableId = createDrive(
                adminToken,
                companyId,
                "Available Drive",
                Instant.now().plusSeconds(86400),
                "8.0",
                1,
                "[\"CSE\"]"
        );
        long expiredId = createDrive(
                adminToken,
                companyId,
                "Expired Drive",
                Instant.now().plusSeconds(86400),
                "8.0",
                1,
                "[\"CSE\"]"
        );
        jdbcTemplate.update(
                "UPDATE drives SET deadline = ? WHERE id = ?",
                Timestamp.from(Instant.now().minusSeconds(60)),
                expiredId
        );
        long closedId = createDrive(
                adminToken,
                companyId,
                "Closed Drive",
                Instant.now().plusSeconds(86400),
                "8.0",
                1,
                "[\"CSE\"]"
        );
        jdbcTemplate.update(
                "UPDATE drives SET status = 'CLOSED' WHERE id = ?",
                closedId
        );

        MvcResult result = mockMvc.perform(
                        get("/api/v1/students/me/drives")
                                .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode drives = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );
        List<Long> driveIds = new ArrayList<>();
        for (JsonNode drive : drives) {
            driveIds.add(drive.get("driveId").longValue());
        }
        assertTrue(driveIds.contains(availableId));
        assertFalse(driveIds.contains(expiredId));
        assertFalse(driveIds.contains(closedId));
    }

    @Test
    void studentViewsDriveDetails() throws Exception {
        String studentToken = registerStudent(
                "phase5.details@example.test",
                "PH5DETAILS",
                "Details Student"
        );
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Details Company");
        long driveId = createDrive(
                adminToken,
                companyId,
                "Details Drive",
                Instant.now().plusSeconds(86400),
                "8.0",
                1,
                "[\"CSE\", \"ISE\"]"
        );

        mockMvc.perform(get("/api/v1/students/me/drives/" + driveId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.driveId").value(driveId))
                .andExpect(jsonPath("$.companyName").value("Details Company"))
                .andExpect(jsonPath("$.jobTitle").value("Details Drive"))
                .andExpect(jsonPath("$.eligible").value(true));
    }

    @Test
    void eligibleStudentReceivesEligibleResult() throws Exception {
        String studentToken = registerStudent(
                "phase5.eligible@example.test",
                "PH5ELIGIBLE",
                "Eligible Student"
        );
        long driveId = createDriveForStudent(
                "Eligible Company",
                "Eligible Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );

        mockMvc.perform(get(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/eligibility")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.eligible").value(true))
                .andExpect(jsonPath("$.reasons").isEmpty());
    }

    @Test
    void ineligibleCgpaIsRejected() throws Exception {
        String studentToken = registerStudent(
                "phase5.cgpa@example.test",
                "PH5CGPA",
                "CGPA Student"
        );
        updateStudent("phase5.cgpa@example.test", "7.00", 0, "CSE");
        long driveId = createDriveForStudent(
                "CGPA Company",
                "CGPA Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("CGPA")
                ));
    }

    @Test
    void ineligibleBranchIsRejected() throws Exception {
        String studentToken = registerStudent(
                "phase5.branch@example.test",
                "PH5BRANCH",
                "Branch Student"
        );
        updateStudent("phase5.branch@example.test", "8.50", 0, "ISE");
        long driveId = createDriveForStudent(
                "Branch Company",
                "Branch Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("Branch")
                ));
    }

    @Test
    void excessiveBacklogsAreRejected() throws Exception {
        String studentToken = registerStudent(
                "phase5.backlogs@example.test",
                "PH5BACKLOGS",
                "Backlog Student"
        );
        updateStudent("phase5.backlogs@example.test", "8.50", 2, "CSE");
        long driveId = createDriveForStudent(
                "Backlog Company",
                "Backlog Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value(
                        org.hamcrest.Matchers.containsString("Backlogs")
                ));
    }

    @Test
    void successfulApplicationUsesAppliedStatus() throws Exception {
        String studentToken = registerStudent(
                "phase5.success@example.test",
                "PH5SUCCESS",
                "Success Student"
        );
        long driveId = createDriveForStudent(
                "Success Company",
                "Success Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );

        MvcResult result = mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.driveId").value(driveId))
                .andExpect(jsonPath("$.status").value("APPLIED"))
                .andExpect(jsonPath("$.appliedAt").exists())
                .andReturn();

        JsonNode response = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );
        assertTrue(response.get("applicationId").longValue() > 0);
    }

    @Test
    void duplicateApplicationIsRejected() throws Exception {
        String studentToken = registerStudent(
                "phase5.duplicate@example.test",
                "PH5DUPLICATE",
                "Duplicate Student"
        );
        long driveId = createDriveForStudent(
                "Duplicate Company",
                "Duplicate Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        String url = "/api/v1/students/me/drives/"
                + driveId
                + "/applications";

        mockMvc.perform(post(url)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated());
        mockMvc.perform(post(url)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict());
    }

    @Test
    void applicationAfterDeadlineIsRejected() throws Exception {
        String studentToken = registerStudent(
                "phase5.deadline@example.test",
                "PH5DEADLINE",
                "Deadline Student"
        );
        long driveId = createDriveForStudent(
                "Deadline Company",
                "Deadline Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        jdbcTemplate.update(
                "UPDATE drives SET deadline = ? WHERE id = ?",
                Timestamp.from(Instant.now().minusSeconds(60)),
                driveId
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict());
    }

    @Test
    void applicationToClosedDriveIsRejected() throws Exception {
        String studentToken = registerStudent(
                "phase5.closed@example.test",
                "PH5CLOSED",
                "Closed Student"
        );
        long driveId = createDriveForStudent(
                "Closed Company",
                "Closed Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        jdbcTemplate.update(
                "UPDATE drives SET status = 'CLOSED' WHERE id = ?",
                driveId
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict());
    }

    @Test
    void applicationToInactiveCompanyDriveIsRejected() throws Exception {
        String studentToken = registerStudent(
                "phase5.inactive@example.test",
                "PH5INACTIVE",
                "Inactive Student"
        );
        long driveId = createDriveForStudent(
                "Inactive Company",
                "Inactive Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        jdbcTemplate.update(
                "UPDATE companies SET active = FALSE "
                        + "WHERE id = (SELECT company_id FROM drives WHERE id = ?)",
                driveId
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isConflict());
    }

    @Test
    void missingStudentProfileIsHandled() throws Exception {
        String email = "phase5.missing.profile@example.test";
        String password = "missing-profile-password";
        jdbcTemplate.update(
                "INSERT INTO users(email, password_hash, role, enabled) "
                        + "VALUES (?, ?, 'STUDENT', TRUE)",
                email,
                new BCryptPasswordEncoder().encode(password)
        );
        String token = login(email, password);
        long driveId = createDriveForStudent(
                "Missing Profile Company",
                "Missing Profile Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void studentViewsOwnApplications() throws Exception {
        String studentToken = registerStudent(
                "phase5.own@example.test",
                "PH5OWN",
                "Own Student"
        );
        long driveId = createDriveForStudent(
                "Own Company",
                "Own Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        MvcResult apply = mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated())
                .andReturn();
        long applicationId = readId(apply, "applicationId");

        mockMvc.perform(get("/api/v1/students/me/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].applicationId").value(applicationId))
                .andExpect(jsonPath("$[0].status").value("APPLIED"));

        mockMvc.perform(get(
                        "/api/v1/students/me/applications/" + applicationId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.applicationId").value(applicationId))
                .andExpect(jsonPath("$.companyName").value("Own Company"));
    }

    @Test
    void studentCannotViewAnotherStudentsApplication() throws Exception {
        String firstToken = registerStudent(
                "phase5.first@example.test",
                "PH5FIRST",
                "First Student"
        );
        String secondToken = registerStudent(
                "phase5.second@example.test",
                "PH5SECOND",
                "Second Student"
        );
        long driveId = createDriveForStudent(
                "Cross Student Company",
                "Cross Student Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        MvcResult apply = mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + firstToken))
                .andExpect(status().isCreated())
                .andReturn();
        long applicationId = readId(apply, "applicationId");

        mockMvc.perform(get(
                        "/api/v1/students/me/applications/" + applicationId)
                        .header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/students/me/applications")
                        .header("Authorization", "Bearer " + secondToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void invalidApplicationIdReturnsNotFound() throws Exception {
        String token = registerStudent(
                "phase5.invalid.application@example.test",
                "PH5INVALIDAPP",
                "Invalid Application"
        );

        mockMvc.perform(get("/api/v1/students/me/applications/999999999")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNotFound());
    }

    @Test
    void unauthenticatedApplicationRequestReturns401() throws Exception {
        mockMvc.perform(get("/api/v1/students/me/applications"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongRoleApplicationRequestReturns403() throws Exception {
        String token = recruiterToken();

        mockMvc.perform(get("/api/v1/students/me/applications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void initialApplicationStatusIsApplied() throws Exception {
        String token = registerStudent(
                "phase5.status@example.test",
                "PH5STATUS",
                "Status Student"
        );
        long driveId = createDriveForStudent(
                "Status Company",
                "Status Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );

        mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APPLIED"));
    }

    @Test
    void studentCannotModifyApplicationStatus() throws Exception {
        String token = registerStudent(
                "phase5.modify@example.test",
                "PH5MODIFY",
                "Modify Student"
        );
        long driveId = createDriveForStudent(
                "Modify Company",
                "Modify Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        MvcResult apply = mockMvc.perform(post(
                        "/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isCreated())
                .andReturn();
        long applicationId = readId(apply, "applicationId");

        mockMvc.perform(put(
                        "/api/v1/students/me/applications/" + applicationId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("{\"status\":\"SELECTED\"}"))
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    void concurrentDuplicateApplicationsCreateOnlyOneRecord() throws Exception {
        String token = registerStudent(
                "phase5.concurrent@example.test",
                "PH5CONCURRENT",
                "Concurrent Student"
        );
        long driveId = createDriveForStudent(
                "Concurrent Company",
                "Concurrent Drive",
                "8.0",
                1,
                "[\"CSE\"]"
        );
        String url = "/api/v1/students/me/drives/"
                + driveId
                + "/applications";
        ExecutorService executor = Executors.newFixedThreadPool(2);
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<Integer>> futures = new ArrayList<>();

        for (int index = 0; index < 2; index++) {
            futures.add(executor.submit(() -> {
                ready.countDown();
                start.await();
                return mockMvc.perform(post(url)
                                .header("Authorization", "Bearer " + token))
                        .andReturn()
                        .getResponse()
                        .getStatus();
            }));
        }

        ready.await();
        start.countDown();
        List<Integer> statuses = futures.stream()
                .map(future -> {
                    try {
                        return future.get();
                    } catch (Exception exception) {
                        throw new IllegalStateException(exception);
                    }
                })
                .toList();
        executor.shutdown();

        assertEquals(1, statuses.stream().filter(status -> status == 201).count());
        assertEquals(1, statuses.stream().filter(status -> status == 409).count());
        Integer applicationCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM applications WHERE drive_id = ? "
                        + "AND student_id = ("
                        + "SELECT user_id FROM student_profiles "
                        + "WHERE usn = 'PH5CONCURRENT')",
                Integer.class,
                driveId
        );
        assertEquals(1, applicationCount);
    }

    private long createDriveForStudent(
            String companyName,
            String driveTitle,
            String minimumCgpa,
            int maximumBacklogs,
            String branches
    ) throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, companyName);
        return createDrive(
                adminToken,
                companyId,
                driveTitle,
                Instant.now().plusSeconds(86400),
                minimumCgpa,
                maximumBacklogs,
                branches
        );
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
                                  "fullName": "%s",
                                  "usn": "%s",
                                  "branch": "CSE"
                                }
                                """.formatted(email, fullName, usn)))
                .andExpect(status().isCreated())
                .andReturn();
        jdbcTemplate.update(
                "UPDATE student_profiles SET cgpa = 8.50, backlogs = 0, "
                        + "branch = 'CSE' "
                        + "WHERE user_id = (SELECT id FROM users WHERE email = ?)",
                email
        );
        return objectMapper.readTree(
                result.getResponse().getContentAsString()
        ).get("token").asText();
    }

    private void updateStudent(
            String email,
            String cgpa,
            int backlogs,
            String branch
    ) {
        jdbcTemplate.update(
                "UPDATE student_profiles SET cgpa = ?, backlogs = ?, branch = ? "
                        + "WHERE user_id = (SELECT id FROM users WHERE email = ?)",
                new BigDecimal(cgpa),
                backlogs,
                branch,
                email
        );
    }

    private String adminToken() throws Exception {
        return login(
                "phase5.seed.admin@example.test",
                "seed-admin-password"
        );
    }

    private String recruiterToken() throws Exception {
        return login(
                "phase5.seed.recruiter@example.test",
                "seed-recruiter-password"
        );
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "%s"
                                }
                                """.formatted(email, password)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(
                result.getResponse().getContentAsString()
        ).get("token").asText();
    }

    private long createCompany(String token, String name) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/admin/companies")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "%s",
                                  "website": null,
                                  "description": null
                                }
                                """.formatted(name)))
                .andExpect(status().isCreated())
                .andReturn();
        return readId(result, "id");
    }

    private long createDrive(
            String token,
            long companyId,
            String title,
            Instant deadline,
            String minimumCgpa,
            int maximumBacklogs,
            String branches
    ) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "companyId": %d,
                                  "title": "%s",
                                  "role": "SDE",
                                  "packageLpa": 12.50,
                                  "minimumCgpa": %s,
                                  "maximumBacklogs": %d,
                                  "deadline": "%s",
                                  "allowedBranches": %s
                                }
                                """.formatted(
                                companyId,
                                title,
                                minimumCgpa,
                                maximumBacklogs,
                                deadline,
                                branches
                        )))
                .andExpect(status().isCreated())
                .andReturn();
        return readId(result, "id");
    }

    private long readId(MvcResult result, String field) throws Exception {
        return objectMapper.readTree(
                result.getResponse().getContentAsString()
        ).get(field).longValue();
    }

    private static String envOrDefault(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
