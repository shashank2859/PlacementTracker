package com.placetrack.admin;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AdminModuleIntegrationTest {

    private static final String TEST_SECRET =
            "phase4-test-secret-that-is-at-least-32-bytes-long";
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
                () -> "phase4.seed.admin@example.test");
        registry.add("bootstrap.seed.admin.password",
                () -> "seed-admin-password");
        registry.add("bootstrap.seed.recruiter.email",
                () -> "phase4.seed.recruiter@example.test");
        registry.add("bootstrap.seed.recruiter.password",
                () -> "seed-recruiter-password");
    }

    @Test
    void companyCrudAndDuplicateProtection() throws Exception {
        String token = adminToken();

        MvcResult create = mockMvc.perform(post("/api/v1/admin/companies")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Acme Systems",
                                  "website": "https://acme.test",
                                  "description": "Test company"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Acme Systems"))
                .andExpect(jsonPath("$.active").value(true))
                .andReturn();
        long companyId = readId(create);

        mockMvc.perform(post("/api/v1/admin/companies")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "acme systems",
                                  "website": null,
                                  "description": null
                                }
                                """))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/v1/admin/companies/" + companyId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Acme Systems"));

        mockMvc.perform(put("/api/v1/admin/companies/" + companyId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Acme Systems Updated",
                                  "website": "https://updated.test",
                                  "description": "Updated"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Acme Systems Updated"));

        mockMvc.perform(delete("/api/v1/admin/companies/" + companyId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/admin/companies/" + companyId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void recruiterProvisioningUsesRecruiterRoleAndBcrypt() throws Exception {
        String token = adminToken();
        long companyId = createCompany(token, "Recruiter Company");

        MvcResult create = mockMvc.perform(post("/api/v1/admin/recruiters")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "phase4.recruiter@example.test",
                                  "password": "recruiter-password",
                                  "companyId": %d
                                }
                                """.formatted(companyId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("RECRUITER"))
                .andExpect(jsonPath("$.enabled").value(true))
                .andReturn();
        long recruiterId = readId(create);

        String passwordHash = jdbcTemplate.queryForObject(
                "SELECT password_hash FROM users WHERE email = ?",
                String.class,
                "phase4.recruiter@example.test"
        );
        assertTrue(passwordHash.startsWith("$2"));

        mockMvc.perform(put("/api/v1/admin/recruiters/" + recruiterId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "companyId": %d,
                                  "enabled": false
                                }
                                """.formatted(companyId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(false));

        mockMvc.perform(delete("/api/v1/admin/recruiters/" + recruiterId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        Boolean enabled = jdbcTemplate.queryForObject(
                "SELECT enabled FROM users WHERE email = ?",
                Boolean.class,
                "phase4.recruiter@example.test"
        );
        assertFalse(enabled);
    }

    @Test
    void studentSearchAndFilteringNeverExposePasswordHash() throws Exception {
        String token = adminToken();
        registerStudent(
                "phase4.student.one@example.test",
                "PH4ONE",
                "Alpha Student"
        );
        registerStudent(
                "phase4.student.two@example.test",
                "PH4TWO",
                "Beta Student"
        );

        jdbcTemplate.update(
                "UPDATE student_profiles SET cgpa = 8.50, backlogs = 1 "
                        + "WHERE usn = ?",
                "PH4ONE"
        );
        jdbcTemplate.update(
                "UPDATE student_profiles SET cgpa = 6.00, backlogs = 3 "
                        + "WHERE usn = ?",
                "PH4TWO"
        );

        mockMvc.perform(get("/api/v1/admin/students")
                        .header("Authorization", "Bearer " + token)
                        .param("name", "Alpha")
                        .param("branch", "CSE")
                        .param("minCgpa", "8.00")
                        .param("maxCgpa", "9.00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].usn").value("PH4ONE"))
                .andExpect(jsonPath("$[0].cgpa").value(8.5))
                .andExpect(jsonPath("$[0].passwordHash").doesNotExist());

        mockMvc.perform(get("/api/v1/admin/students")
                        .header("Authorization", "Bearer " + token)
                        .param("usn", "PH4TWO"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].fullName").value("Beta Student"))
                .andExpect(jsonPath("$[0].backlogs").value(3));
    }

    @Test
    void placementDriveCrudOpenCloseAndDeactivate() throws Exception {
        String token = adminToken();
        long companyId = createCompany(token, "Drive Company");
        String deadline = Instant.now().plusSeconds(86400).toString();

        MvcResult create = mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(companyId, deadline, "SDE", "8.0")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("OPEN"))
                .andExpect(jsonPath("$.active").value(true))
                .andReturn();
        long driveId = readId(create);

        mockMvc.perform(put("/api/v1/admin/drives/" + driveId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(companyId, deadline, "Senior SDE", "8.5")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("Senior SDE"))
                .andExpect(jsonPath("$.minimumCgpa").value(8.5));

        mockMvc.perform(post("/api/v1/admin/drives/" + driveId + "/close")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CLOSED"));

        mockMvc.perform(post("/api/v1/admin/drives/" + driveId + "/open")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("OPEN"));

        mockMvc.perform(delete("/api/v1/admin/drives/" + driveId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/admin/drives/" + driveId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));
    }

    @Test
    void dashboardReturnsActualDatabaseStatistics() throws Exception {
        String token = adminToken();
        long students = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM student_profiles",
                Long.class
        );
        long companies = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM companies",
                Long.class
        );
        long recruiters = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM recruiter_profiles",
                Long.class
        );
        long drives = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM drives",
                Long.class
        );
        long activeDrives = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM drives WHERE active AND status = 'OPEN'",
                Long.class
        );

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").value(students))
                .andExpect(jsonPath("$.totalCompanies").value(companies))
                .andExpect(jsonPath("$.totalRecruiters").value(recruiters))
                .andExpect(jsonPath("$.totalPlacementDrives").value(drives))
                .andExpect(jsonPath("$.activePlacementDrives").value(activeDrives));
    }

    @Test
    void unauthenticatedAndWrongRoleReceive401And403() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard"))
                .andExpect(status().isUnauthorized());

        String studentToken = registerStudent(
                "phase4.wrong.role@example.test",
                "PH4WRONGROLE",
                "Wrong Role"
        );
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void driveDeadlineAndInactiveCompanyAreValidated() throws Exception {
        String token = adminToken();
        long companyId = createCompany(token, "Deadline Company");
        String pastDeadline = Instant.now().minusSeconds(60).toString();

        mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(companyId, pastDeadline, "SDE", "8.0")))
                .andExpect(status().isBadRequest());

        mockMvc.perform(delete("/api/v1/admin/companies/" + companyId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                companyId,
                                Instant.now().plusSeconds(86400).toString(),
                                "SDE",
                                "8.0"
                        )))
                .andExpect(status().isBadRequest());
    }

    @Test
    void invalidCgpaAndBacklogCriteriaAreRejected() throws Exception {
        String token = adminToken();
        long companyId = createCompany(token, "Validation Company");
        String deadline = Instant.now().plusSeconds(86400).toString();

        mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                companyId,
                                deadline,
                                "SDE",
                                "-0.01",
                                2,
                                "[\"CSE\"]"
                        )))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                companyId,
                                deadline,
                                "SDE",
                                "10.01",
                                2,
                                "[\"CSE\"]"
                        )))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                companyId,
                                deadline,
                                "SDE",
                                "8.0",
                                -1,
                                "[\"CSE\"]"
                        )))
                .andExpect(status().isBadRequest());
    }

    @Test
    void allowedBranchesArePersistedAndRetrievedExactly() throws Exception {
        String token = adminToken();
        long companyId = createCompany(token, "Branch Company");
        String deadline = Instant.now().plusSeconds(86400).toString();

        MvcResult create = mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                companyId,
                                deadline,
                                "SDE",
                                "8.0",
                                2,
                                "[\"CSE\", \"ISE\", \"AIML\"]"
                        )))
                .andExpect(status().isCreated())
                .andReturn();
        long driveId = readId(create);

        MvcResult retrieve = mockMvc.perform(
                        get("/api/v1/admin/drives/" + driveId)
                                .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode response = objectMapper.readTree(
                retrieve.getResponse().getContentAsString()
        );
        Set<String> branches = Set.of(
                response.get("allowedBranches").get(0).asText(),
                response.get("allowedBranches").get(1).asText(),
                response.get("allowedBranches").get(2).asText()
        );
        assertEquals(Set.of("CSE", "ISE", "AIML"), branches);
    }

    @Test
    void nonexistentCompaniesReturnNotFoundForRecruiterAndDrive() throws Exception {
        String token = adminToken();
        long nonexistentCompanyId = 999999999L;

        mockMvc.perform(post("/api/v1/admin/recruiters")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "phase4.missing.company.recruiter@example.test",
                                  "password": "recruiter-password",
                                  "companyId": %d
                                }
                                """.formatted(nonexistentCompanyId)))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                nonexistentCompanyId,
                                Instant.now().plusSeconds(86400).toString(),
                                "SDE",
                                "8.0"
                        )))
                .andExpect(status().isNotFound());
    }

    @Test
    void inactiveCompanyRejectsRecruiterCreationAndReassignment() throws Exception {
        String token = adminToken();
        long activeCompanyId = createCompany(token, "Active Company");
        long inactiveCompanyId = createCompany(token, "Inactive Company");

        mockMvc.perform(delete("/api/v1/admin/companies/" + inactiveCompanyId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(post("/api/v1/admin/recruiters")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "phase4.inactive.company@example.test",
                                  "password": "recruiter-password",
                                  "companyId": %d
                                }
                                """.formatted(inactiveCompanyId)))
                .andExpect(status().isConflict());

        MvcResult createRecruiter = mockMvc.perform(
                        post("/api/v1/admin/recruiters")
                                .header("Authorization", "Bearer " + token)
                                .contentType(APPLICATION_JSON)
                                .content("""
                                        {
                                          "email": "phase4.preserve.company@example.test",
                                          "password": "recruiter-password",
                                          "companyId": %d
                                        }
                                        """.formatted(activeCompanyId)))
                .andExpect(status().isCreated())
                .andReturn();
        long recruiterId = readId(createRecruiter);

        mockMvc.perform(put("/api/v1/admin/recruiters/" + recruiterId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "companyId": %d,
                                  "enabled": false
                                }
                                """.formatted(inactiveCompanyId)))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/v1/admin/recruiters/" + recruiterId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyId").value(activeCompanyId))
                .andExpect(jsonPath("$.enabled").value(true));

        long driveId = createDrive(
                token,
                activeCompanyId,
                "Active Drive"
        );
        mockMvc.perform(put("/api/v1/admin/drives/" + driveId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                inactiveCompanyId,
                                Instant.now().plusSeconds(86400).toString(),
                                "SDE",
                                "8.0"
                        )))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/v1/admin/drives/" + driveId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyId").value(activeCompanyId));
    }

    private String adminToken() throws Exception {
        MvcResult login = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "phase4.seed.admin@example.test",
                                  "password": "seed-admin-password"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(
                login.getResponse().getContentAsString()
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
        return readId(result);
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
        return objectMapper.readTree(
                result.getResponse().getContentAsString()
        ).get("token").asText();
    }

    private String driveJson(
            long companyId,
            String deadline,
            String role,
            String minimumCgpa
    ) {
        return """
                {
                  "companyId": %d,
                  "title": "Campus Drive",
                  "role": "%s",
                  "packageLpa": 12.50,
                  "minimumCgpa": %s,
                  "maximumBacklogs": 2,
                  "deadline": "%s",
                  "allowedBranches": ["CSE", "ISE"]
                }
                """.formatted(companyId, role, minimumCgpa, deadline);
    }

    private String driveJson(
            long companyId,
            String deadline,
            String role,
            String minimumCgpa,
            int maximumBacklogs,
            String allowedBranches
    ) {
        return """
                {
                  "companyId": %d,
                  "title": "Campus Drive",
                  "role": "%s",
                  "packageLpa": 12.50,
                  "minimumCgpa": %s,
                  "maximumBacklogs": %d,
                  "deadline": "%s",
                  "allowedBranches": %s
                }
                """.formatted(
                companyId,
                role,
                minimumCgpa,
                maximumBacklogs,
                deadline,
                allowedBranches
        );
    }

    private long createDrive(
            String token,
            long companyId,
            String title
    ) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/admin/drives")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content(driveJson(
                                companyId,
                                Instant.now().plusSeconds(86400).toString(),
                                title,
                                "8.0"
                        )))
                .andExpect(status().isCreated())
                .andReturn();
        return readId(result);
    }

    private long readId(MvcResult result) throws Exception {
        return objectMapper.readTree(
                result.getResponse().getContentAsString()
        ).get("id").longValue();
    }

    private static String envOrDefault(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
