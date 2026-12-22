package com.placetrack.common;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import javax.sql.DataSource;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PostgreSqlIntegrationTest {

    private static final Set<String> APPLICATION_TABLES = Set.of(
            "users",
            "student_profiles",
            "companies",
            "recruiter_profiles",
            "drives",
            "drive_allowed_branches",
            "applications",
            "placement_records"
    );

    private static JdbcTemplate jdbcTemplate;
    private static MockMvc mockMvc;

    @BeforeAll
    static void migrateDatabase() {
        String url = envOrDefault("TEST_DB_URL",
                "jdbc:postgresql://localhost:5432/placetrack_test");
        String username = envOrDefault("TEST_DB_USERNAME",
                envOrDefault("DB_USERNAME", "postgres"));
        String password = envOrDefault("TEST_DB_PASSWORD",
                envOrDefault("DB_PASSWORD", ""));

        DataSource dataSource = new DriverManagerDataSource(url, username, password);
        Flyway.configure()
                .dataSource(dataSource)
                .cleanDisabled(false)
                .load()
                .clean();
        Flyway.configure()
                .dataSource(dataSource)
                .load()
                .migrate();

        jdbcTemplate = new JdbcTemplate(dataSource);
        mockMvc = MockMvcBuilders.standaloneSetup(new HealthController(jdbcTemplate)).build();
    }

    @Test
    void flywayV1WasApplied() {
        Integer appliedMigrations = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM flyway_schema_history WHERE version = '1' AND success",
                Integer.class
        );

        assertEquals(1, appliedMigrations);
    }

    @Test
    void allApplicationTablesExist() {
        Set<String> tables = Set.copyOf(jdbcTemplate.queryForList(
                """
                SELECT table_name
                FROM information_schema.tables
                WHERE table_schema = 'public'
                  AND table_type = 'BASE TABLE'
                  AND table_name IN (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                String.class,
                APPLICATION_TABLES.toArray()
        ));

        assertEquals(APPLICATION_TABLES, tables);
    }

    @Test
    void healthEndpointReturnsUpAgainstPostgreSql() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("UP"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    private static String envOrDefault(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
