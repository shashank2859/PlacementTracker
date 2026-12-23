package com.placetrack.auth;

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

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthenticationIntegrationTest {

    private static final String TEST_SECRET =
            "phase2-test-secret-that-is-at-least-32-bytes-long";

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
                () -> "phase2.seed.admin@example.test");
        registry.add("bootstrap.seed.admin.password",
                () -> "seed-admin-password");
        registry.add("bootstrap.seed.recruiter.email",
                () -> "phase2.seed.recruiter@example.test");
        registry.add("bootstrap.seed.recruiter.password",
                () -> "seed-recruiter-password");
    }

    @Test
    void registerLoginAndMeUseRealDatabaseAndJwt() throws Exception {
        String email = "phase2.student@example.test";
        String password = "correct-password";

        MvcResult registerResult = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(registerRequest(
                                email,
                                password,
                                "STUDENT",
                                "Phase Two Student",
                                "PH2STUDENT",
                                "CSE"
                        )))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.user.email").value(email))
                .andExpect(jsonPath("$.user.role").value("STUDENT"))
                .andReturn();

        String passwordHash = jdbcTemplate.queryForObject(
                "SELECT password_hash FROM users WHERE email = ?",
                String.class,
                email
        );
        assertNotEquals(password, passwordHash);
        assertTrue(passwordHash.startsWith("$2"));

        Map<String, Object> profile = jdbcTemplate.queryForMap(
                """
                SELECT sp.full_name, sp.usn, sp.branch
                FROM student_profiles sp
                JOIN users u ON u.id = sp.user_id
                WHERE u.email = ?
                """,
                email
        );
        assertEquals("Phase Two Student", profile.get("full_name"));
        assertEquals("PH2STUDENT", profile.get("usn"));
        assertEquals("CSE", profile.get("branch"));

        JsonNode registerJson = objectMapper.readTree(
                registerResult.getResponse().getContentAsString()
        );
        String token = registerJson.get("token").asText();

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content(loginRequest(email, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value(email));

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("STUDENT"));
    }

    @Test
    void duplicateEmailReturnsConflict() throws Exception {
        String email = "phase2.duplicate@example.test";
        String request = registerRequest(
                email,
                "correct-password",
                "STUDENT",
                "Duplicate Email",
                "PH2DUPEMAIL",
                "CSE"
        );

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Conflict"));
    }

    @Test
    void invalidPasswordReturnsUnauthorized() throws Exception {
        String email = "phase2.invalid@example.test";

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(registerRequest(
                                email,
                                "correct-password",
                                "STUDENT",
                                "Invalid Password",
                                "PH2INVALID",
                                "CSE"
                        )))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content(loginRequest(email, "wrong-password")))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Unauthorized"));
    }

    @Test
    void roleMismatchReturnsForbidden() throws Exception {
        String email = "phase2.role@example.test";

        MvcResult registerResult = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(registerRequest(
                                email,
                                "correct-password",
                                "STUDENT",
                                "Role Mismatch",
                                "PH2ROLE",
                                "CSE"
                        )))
                .andExpect(status().isCreated())
                .andReturn();

        String token = objectMapper.readTree(
                registerResult.getResponse().getContentAsString()
        ).get("token").asText();

        mockMvc.perform(get("/api/v1/admin/check")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void missingBearerTokenReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void allowedOriginReceivesCorsHeaders() throws Exception {
        mockMvc.perform(get("/api/v1/health")
                        .header("Origin", "http://localhost:5173"))
                .andExpect(status().isOk())
                .andExpect(header().string(
                        "Access-Control-Allow-Origin",
                        "http://localhost:5173"
                ))
                .andExpect(header().string(
                        "Access-Control-Expose-Headers",
                        "Content-Disposition"
                ))
                .andExpect(header().doesNotExist(
                        "Access-Control-Allow-Credentials"
                ));
    }

    @Test
    void rejectedOriginIsForbidden() throws Exception {
        mockMvc.perform(get("/api/v1/health")
                        .header("Origin", "http://localhost:5174"))
                .andExpect(status().isForbidden());
    }

    @Test
    void allowedOriginPreflightReturnsCorsConfiguration() throws Exception {
        mockMvc.perform(options("/api/v1/auth/login")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST")
                        .header(
                                "Access-Control-Request-Headers",
                                "Authorization, Content-Type, Accept"
                        ))
                .andExpect(status().isOk())
                .andExpect(header().string(
                        "Access-Control-Allow-Origin",
                        "http://localhost:5173"
                ))
                .andExpect(header().string(
                        "Access-Control-Allow-Methods",
                        "GET,POST,PUT,DELETE,OPTIONS"
                ))
                .andExpect(header().string(
                        "Access-Control-Allow-Headers",
                        "Authorization, Content-Type, Accept"
                ))
                .andExpect(header().string(
                        "Access-Control-Max-Age",
                        "3600"
                ));
    }

    @Test
    void invalidBearerTokenReturnsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void publicRegistrationAlwaysCreatesStudent() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(registerRequest(
                                "phase2.admin-role@example.test",
                                "correct-password",
                                "ADMIN",
                                "Admin Role Request",
                                "PH2ADMINROLE",
                                "CSE"
                        )))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("STUDENT"));

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(registerRequest(
                                "phase2.recruiter-role@example.test",
                                "correct-password",
                                "RECRUITER",
                                "Recruiter Role Request",
                                "PH2RECRUITERROLE",
                                "ISE"
                        )))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("STUDENT"));
    }

    @Test
    void duplicateUsnReturnsConflictWithoutCreatingUser() throws Exception {
        String firstEmail = "phase2.first-usn@example.test";
        String secondEmail = "phase2.second-usn@example.test";

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(registerRequest(
                                firstEmail,
                                "correct-password",
                                "STUDENT",
                                "First USN",
                                "PH2DUPUSN",
                                "CSE"
                        )))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(registerRequest(
                                secondEmail,
                                "correct-password",
                                "STUDENT",
                                "Second USN",
                                "ph2dupusn",
                                "ISE"
                        )))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("Conflict"));

        Integer userCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM users WHERE email = ?",
                Integer.class,
                secondEmail
        );
        assertEquals(0, userCount);
    }

    @Test
    void secureSeedCreatesAdminAndRecruiterWithBcryptHashes() {
        assertSeededUser(
                "phase2.seed.admin@example.test",
                "ADMIN"
        );
        assertSeededUser(
                "phase2.seed.recruiter@example.test",
                "RECRUITER"
        );
    }

    private void assertSeededUser(String email, String role) {
        String storedRole = jdbcTemplate.queryForObject(
                "SELECT role FROM users WHERE email = ?",
                String.class,
                email
        );
        String passwordHash = jdbcTemplate.queryForObject(
                "SELECT password_hash FROM users WHERE email = ?",
                String.class,
                email
        );

        assertEquals(role, storedRole);
        assertTrue(passwordHash.startsWith("$2"));
    }

    private static String registerRequest(
            String email,
            String password,
            String role,
            String fullName,
            String usn,
            String branch
    ) {
        return """
                {
                  "email": "%s",
                  "password": "%s",
                  "role": "%s",
                  "fullName": "%s",
                  "usn": "%s",
                  "branch": "%s"
                }
                """.formatted(email, password, role, fullName, usn, branch);
    }

    private static String loginRequest(String email, String password) {
        return """
                {
                  "email": "%s",
                  "password": "%s"
                }
                """.formatted(email, password);
    }

    private static String envOrDefault(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
