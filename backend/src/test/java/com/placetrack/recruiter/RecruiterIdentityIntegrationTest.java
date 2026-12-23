package com.placetrack.recruiter;

import org.flywaydb.core.Flyway;
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
class RecruiterIdentityIntegrationTest {

    private static final String TEST_SECRET =
            "phase6-test-secret-that-is-at-least-32-bytes-long";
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
        validateTestDatabaseUrl(DB_URL);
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
                () -> "phase6.seed.admin@example.test");
        registry.add("bootstrap.seed.admin.password",
                () -> "seed-admin-password");
        registry.add("bootstrap.seed.recruiter.email",
                () -> "phase6.seed.recruiter@example.test");
        registry.add("bootstrap.seed.recruiter.password",
                () -> "seed-recruiter-password");
    }

    private static void validateTestDatabaseUrl(String databaseUrl) {
        if (databaseUrl == null ||
                !databaseUrl.matches(
                        "^jdbc:postgresql://[^/]+/placetrack_test(?:\\?.*)?$")) {
            throw new IllegalStateException(
                    "Unsafe test database URL. Only placetrack_test is allowed."
            );
        }
    }

    @Test
    void validRecruiterReceivesOwnProfileAndCompany() throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Identity Company");
        MvcResult recruiter = createRecruiter(
                adminToken,
                "phase6.valid.recruiter@example.test",
                companyId
        );
        long recruiterId = readId(recruiter);
        String recruiterToken = login(
                "phase6.valid.recruiter@example.test",
                "recruiter-password"
        );

        mockMvc.perform(get("/api/v1/recruiter/me")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recruiterId").value(recruiterId))
                .andExpect(jsonPath("$.name").value("phase6.valid.recruiter"))
                .andExpect(jsonPath("$.email").value(
                        "phase6.valid.recruiter@example.test"
                ))
                .andExpect(jsonPath("$.companyId").value(companyId))
                .andExpect(jsonPath("$.companyName").value("Identity Company"))
                .andExpect(jsonPath("$.companyActive").value(true))
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.secret").doesNotExist())
                .andExpect(jsonPath("$.jwt").doesNotExist());
    }

    @Test
    void requestParametersCannotSelectAnotherRecruiter() throws Exception {
        String adminToken = adminToken();
        long firstCompanyId = createCompany(adminToken, "First Company");
        long secondCompanyId = createCompany(adminToken, "Second Company");
        MvcResult firstRecruiter = createRecruiter(
                adminToken,
                "phase6.first.recruiter@example.test",
                firstCompanyId
        );
        MvcResult secondRecruiter = createRecruiter(
                adminToken,
                "phase6.second.recruiter@example.test",
                secondCompanyId
        );
        long firstRecruiterId = readId(firstRecruiter);
        long secondRecruiterId = readId(secondRecruiter);
        String firstToken = login(
                "phase6.first.recruiter@example.test",
                "recruiter-password"
        );

        mockMvc.perform(get("/api/v1/recruiter/me")
                        .header("Authorization", "Bearer " + firstToken)
                        .param("recruiterId", String.valueOf(secondRecruiterId))
                        .param("companyId", String.valueOf(secondCompanyId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recruiterId").value(firstRecruiterId))
                .andExpect(jsonPath("$.companyId").value(firstCompanyId))
                .andExpect(jsonPath("$.email").value(
                        "phase6.first.recruiter@example.test"
                ));
    }

    @Test
    void recruiterWithoutProfileReturns404() throws Exception {
        String recruiterToken = login(
                "phase6.seed.recruiter@example.test",
                "seed-recruiter-password"
        );

        mockMvc.perform(get("/api/v1/recruiter/me")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));

        mockMvc.perform(get("/api/v1/recruiter/drives")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));

        mockMvc.perform(get("/api/v1/recruiter/drives/1")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));

        mockMvc.perform(get("/api/v1/recruiter/drives/1/applications")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));

        mockMvc.perform(get("/api/v1/recruiter/applications/1")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));
    }

    @Test
    void unauthenticatedRequestReturns401() throws Exception {
        mockMvc.perform(get("/api/v1/recruiter/me"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/recruiter/drives"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/recruiter/drives/999999999"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void studentAndAdminReceive403() throws Exception {
        String studentToken = registerStudent();
        String adminToken = adminToken();

        mockMvc.perform(get("/api/v1/recruiter/me")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/recruiter/me")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/recruiter/drives")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/recruiter/drives")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/recruiter/drives/999999999")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/recruiter/drives/999999999")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());
    }

    @Test
    void recruiterListsAndRetrievesOnlyOwnCompanyDrives() throws Exception {
        String adminToken = adminToken();
        long firstCompanyId = createCompany(adminToken, "Own Drive Company");
        long secondCompanyId = createCompany(adminToken, "Other Drive Company");
        createRecruiter(
                adminToken,
                "phase6.own.drives@example.test",
                firstCompanyId
        );
        String recruiterToken = login(
                "phase6.own.drives@example.test",
                "recruiter-password"
        );
        long ownDriveId = createDrive(
                adminToken,
                firstCompanyId,
                "Own Drive",
                "8.0",
                "[\"CSE\", \"ISE\"]"
        );
        long otherDriveId = createDrive(
                adminToken,
                secondCompanyId,
                "Other Drive",
                "7.0",
                "[\"ECE\"]"
        );

        mockMvc.perform(get("/api/v1/recruiter/drives")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .param("companyId", String.valueOf(secondCompanyId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(ownDriveId))
                .andExpect(jsonPath("$[0].companyId").value(firstCompanyId))
                .andExpect(jsonPath("$[0].title").value("Own Drive"))
                .andExpect(jsonPath("$[0].allowedBranches")
                        .value(org.hamcrest.Matchers.containsInAnyOrder("CSE", "ISE")));

        mockMvc.perform(get("/api/v1/recruiter/drives/" + ownDriveId)
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(ownDriveId))
                .andExpect(jsonPath("$.companyId").value(firstCompanyId))
                .andExpect(jsonPath("$.allowedBranches")
                        .value(org.hamcrest.Matchers.containsInAnyOrder("CSE", "ISE")));

        mockMvc.perform(get("/api/v1/recruiter/drives/" + otherDriveId)
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));
    }

    @Test
    void unknownDriveIdReturns404() throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Unknown Drive Company");
        createRecruiter(
                adminToken,
                "phase6.unknown.drive@example.test",
                companyId
        );
        String recruiterToken = login(
                "phase6.unknown.drive@example.test",
                "recruiter-password"
        );

        mockMvc.perform(get("/api/v1/recruiter/drives/999999999")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Not Found"));
    }

    @Test
    void emptyCompanyDriveListReturnsEmptyArray() throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Empty Drive Company");
        createRecruiter(
                adminToken,
                "phase6.empty.drives@example.test",
                companyId
        );
        String recruiterToken = login(
                "phase6.empty.drives@example.test",
                "recruiter-password"
        );

        mockMvc.perform(get("/api/v1/recruiter/drives")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());
    }

    @Test
    void inactiveCompanyAndInactiveDriveBehaviorIsReturned() throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Inactive State Company");
        createRecruiter(
                adminToken,
                "phase6.inactive.state@example.test",
                companyId
        );
        String recruiterToken = login(
                "phase6.inactive.state@example.test",
                "recruiter-password"
        );
        long driveId = createDrive(
                adminToken,
                companyId,
                "Inactive State Drive",
                "8.0",
                "[\"CSE\"]"
        );

        mockMvc.perform(delete("/api/v1/admin/drives/" + driveId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/recruiter/drives/" + driveId)
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(driveId))
                .andExpect(jsonPath("$.active").value(false));

        mockMvc.perform(delete("/api/v1/admin/companies/" + companyId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/recruiter/me")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.companyActive").value(false));

        mockMvc.perform(get("/api/v1/recruiter/drives")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(driveId))
                .andExpect(jsonPath("$[0].active").value(false));
    }

    @Test
    void recruiterListsOwnCompanyApplicants() throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Applicant Company");
        createRecruiter(
                adminToken,
                "phase6.applicant.recruiter@example.test",
                companyId
        );
        String recruiterToken = login(
                "phase6.applicant.recruiter@example.test",
                "recruiter-password"
        );
        long driveId = createDrive(
                adminToken,
                companyId,
                "Applicant Drive",
                "8.0",
                "[\"CSE\"]"
        );
        String studentToken = registerStudent(
                "phase6.applicant.student@example.test",
                "PH6APPLICANT",
                "Applicant Student"
        );
        long applicationId = apply(studentToken, driveId);

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/"
                                + driveId
                                + "/applications")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].applicationId").value(applicationId))
                .andExpect(jsonPath("$[0].status").value("APPLIED"))
                .andExpect(jsonPath("$[0].appliedAt").exists())
                .andExpect(jsonPath("$[0].studentName").value("Applicant Student"))
                .andExpect(jsonPath("$[0].usn").value("PH6APPLICANT"))
                .andExpect(jsonPath("$[0].branch").value("CSE"))
                .andExpect(jsonPath("$[0].cgpa").value(8.5))
                .andExpect(jsonPath("$[0].backlogs").value(0))
                .andExpect(jsonPath("$[0].resumeAvailable").value(false))
                .andExpect(jsonPath("$[0].passwordHash").doesNotExist())
                .andExpect(jsonPath("$[0].password").doesNotExist());
    }

    @Test
    void recruiterViewsOwnCompanyApplicationDetails() throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Application Detail Company");
        createRecruiter(
                adminToken,
                "phase6.detail.recruiter@example.test",
                companyId
        );
        String recruiterToken = login(
                "phase6.detail.recruiter@example.test",
                "recruiter-password"
        );
        long driveId = createDrive(
                adminToken,
                companyId,
                "Application Detail Drive",
                "8.0",
                "[\"CSE\"]"
        );
        String studentToken = registerStudent(
                "phase6.detail.student@example.test",
                "PH6DETAIL",
                "Detail Student"
        );
        jdbcTemplate.update(
                "UPDATE student_profiles SET phone = '9876543210' "
                        + "WHERE usn = 'PH6DETAIL'"
        );
        long applicationId = apply(studentToken, driveId);

        mockMvc.perform(get(
                        "/api/v1/recruiter/applications/" + applicationId)
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.applicationId").value(applicationId))
                .andExpect(jsonPath("$.studentName").value("Detail Student"))
                .andExpect(jsonPath("$.usn").value("PH6DETAIL"))
                .andExpect(jsonPath("$.phone").value("9876543210"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.secret").doesNotExist());
    }

    @Test
    void recruiterCannotAccessAnotherCompanyApplicantsOrApplication()
            throws Exception {
        String adminToken = adminToken();
        long ownCompanyId = createCompany(adminToken, "Own Applicant Company");
        long otherCompanyId = createCompany(adminToken, "Other Applicant Company");
        createRecruiter(
                adminToken,
                "phase6.cross.recruiter@example.test",
                ownCompanyId
        );
        createRecruiter(
                adminToken,
                "phase6.cross.other.recruiter@example.test",
                otherCompanyId
        );
        String recruiterToken = login(
                "phase6.cross.recruiter@example.test",
                "recruiter-password"
        );
        String otherRecruiterToken = login(
                "phase6.cross.other.recruiter@example.test",
                "recruiter-password"
        );
        long otherDriveId = createDrive(
                adminToken,
                otherCompanyId,
                "Other Applicant Drive",
                "8.0",
                "[\"CSE\"]"
        );
        String otherStudentToken = registerStudent(
                "phase6.cross.student@example.test",
                "PH6CROSS",
                "Cross Student"
        );
        long otherApplicationId = apply(otherStudentToken, otherDriveId);

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/"
                                + otherDriveId
                                + "/applications")
                        .header("Authorization", "Bearer " + otherRecruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].applicationId")
                        .value(otherApplicationId));

        mockMvc.perform(get(
                        "/api/v1/recruiter/applications/"
                                + otherApplicationId)
                        .header("Authorization", "Bearer " + otherRecruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.applicationId")
                        .value(otherApplicationId));

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/"
                                + otherDriveId
                                + "/applications")
                        .header("Authorization", "Bearer " + recruiterToken)
                        .param("companyId", String.valueOf(ownCompanyId)))
                .andExpect(status().isNotFound());

        MvcResult crossCompanyApplicationResult = mockMvc.perform(get(
                        "/api/v1/recruiter/applications/"
                                + otherApplicationId)
                        .header("Authorization", "Bearer " + recruiterToken)
                        .param("companyId", String.valueOf(ownCompanyId)))
                .andExpect(status().isNotFound())
                .andReturn();

        MvcResult unknownApplicationResult = mockMvc.perform(get(
                        "/api/v1/recruiter/applications/999999999")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound())
                .andReturn();

        assertEquals(
                unknownApplicationResult.getResponse().getContentAsString(),
                crossCompanyApplicationResult.getResponse().getContentAsString()
        );
    }

    @Test
    void emptyApplicantListAndUnknownResourcesReturnExpectedErrors()
            throws Exception {
        String adminToken = adminToken();
        long companyId = createCompany(adminToken, "Empty Applicant Company");
        createRecruiter(
                adminToken,
                "phase6.empty.applicant@example.test",
                companyId
        );
        String recruiterToken = login(
                "phase6.empty.applicant@example.test",
                "recruiter-password"
        );
        long emptyDriveId = createDrive(
                adminToken,
                companyId,
                "Empty Applicant Drive",
                "8.0",
                "[\"CSE\"]"
        );

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/"
                                + emptyDriveId
                                + "/applications")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isEmpty());

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/999999999/applications")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get(
                        "/api/v1/recruiter/applications/999999999")
                        .header("Authorization", "Bearer " + recruiterToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void applicantEndpointsEnforceAuthenticationAndRole() throws Exception {
        String studentToken = registerStudent(
                "phase6.role.student@example.test",
                "PH6ROLE",
                "Role Student"
        );
        String adminToken = adminToken();

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/1/applications"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get(
                        "/api/v1/recruiter/applications/1"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/1/applications")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get(
                        "/api/v1/recruiter/applications/1")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get(
                        "/api/v1/recruiter/drives/1/applications")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get(
                        "/api/v1/recruiter/applications/1")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isForbidden());
    }

    private String adminToken() throws Exception {
        return login(
                "phase6.seed.admin@example.test",
                "seed-admin-password"
        );
    }

    private String registerStudent() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "phase6.student@example.test",
                                  "password": "correct-password",
                                  "fullName": "Phase Six Student",
                                  "usn": "PH6STUDENT",
                                  "branch": "CSE"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(
                result.getResponse().getContentAsString()
        ).get("token").asText();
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

    private long apply(String studentToken, long driveId) throws Exception {
        MvcResult result = mockMvc.perform(
                        post("/api/v1/students/me/drives/"
                                + driveId
                                + "/applications")
                                .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );
        return json.get("applicationId").longValue();
    }

    private long createCompany(String token, String name) throws Exception {
        MvcResult result = mockMvc.perform(
                        post("/api/v1/admin/companies")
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

    private long createDrive(
            String token,
            long companyId,
            String title,
            String minimumCgpa,
            String branches
    ) throws Exception {
        MvcResult result = mockMvc.perform(
                        post("/api/v1/admin/drives")
                                .header("Authorization", "Bearer " + token)
                                .contentType(APPLICATION_JSON)
                                .content("""
                                        {
                                          "companyId": %d,
                                          "title": "%s",
                                          "role": "SDE",
                                          "packageLpa": 12.50,
                                          "minimumCgpa": %s,
                                          "maximumBacklogs": 2,
                                          "deadline": "%s",
                                          "allowedBranches": %s
                                        }
                                        """.formatted(
                                        companyId,
                                        title,
                                        minimumCgpa,
                                        java.time.Instant.now()
                                                .plusSeconds(86400),
                                        branches
                                )))
                .andExpect(status().isCreated())
                .andReturn();
        return readId(result);
    }

    private MvcResult createRecruiter(
            String token,
            String email,
            long companyId
    ) throws Exception {
        return mockMvc.perform(post("/api/v1/admin/recruiters")
                        .header("Authorization", "Bearer " + token)
                        .contentType(APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "%s",
                                  "password": "recruiter-password",
                                  "companyId": %d
                                }
                                """.formatted(email, companyId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("RECRUITER"))
                .andReturn();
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

    private long readId(MvcResult result) throws Exception {
        JsonNode json = objectMapper.readTree(
                result.getResponse().getContentAsString()
        );
        return json.get("id").longValue();
    }

    private static String envOrDefault(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
