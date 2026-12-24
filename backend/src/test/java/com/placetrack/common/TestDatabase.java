package com.placetrack.common;

import org.flywaydb.core.Flyway;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import javax.sql.DataSource;
import java.net.URI;

public final class TestDatabase {

    private static final String URL = requiredEnvironmentVariable("TEST_DB_URL");
    private static final String USERNAME =
            requiredEnvironmentVariable("TEST_DB_USERNAME");
    private static final String PASSWORD =
            requiredEnvironmentVariable("TEST_DB_PASSWORD");

    static {
        if (!"true".equalsIgnoreCase(System.getenv("TEST_DB_ALLOW_CLEAN"))) {
            throw new IllegalStateException(
                    "Set TEST_DB_ALLOW_CLEAN=true to allow Flyway to clean the test database."
            );
        }
        validateDatabaseUrl(URL);
    }

    private TestDatabase() {
    }

    public static String url() {
        return URL;
    }

    public static String username() {
        return USERNAME;
    }

    public static String password() {
        return PASSWORD;
    }

    public static DataSource dataSource() {
        DriverManagerDataSource dataSource = new DriverManagerDataSource();
        dataSource.setUrl(URL);
        dataSource.setUsername(USERNAME);
        dataSource.setPassword(PASSWORD);
        return dataSource;
    }

    public static void cleanAndMigrate() {
        Flyway.configure()
                .dataSource(dataSource())
                .cleanDisabled(false)
                .load()
                .clean();
        Flyway.configure()
                .dataSource(dataSource())
                .load()
                .migrate();
    }

    private static String requiredEnvironmentVariable(String name) {
        String value = System.getenv(name);
        if (value == null || (value.isBlank() && !name.equals("TEST_DB_PASSWORD"))) {
            throw new IllegalStateException(
                    "Required test database environment variable is not set: " + name
            );
        }
        return value;
    }

    private static void validateDatabaseUrl(String url) {
        URI databaseUri;
        try {
            if (!url.startsWith("jdbc:")) {
                throw new IllegalArgumentException();
            }
            databaseUri = URI.create(url.substring("jdbc:".length()));
        } catch (IllegalArgumentException exception) {
            throw unsafeUrl();
        }

        if (!"postgresql".equals(databaseUri.getScheme())
                || databaseUri.getHost() == null
                || databaseUri.getUserInfo() != null
                || !"/placetrack_test".equals(databaseUri.getPath())
                || databaseUri.getFragment() != null) {
            throw unsafeUrl();
        }
    }

    private static IllegalStateException unsafeUrl() {
        return new IllegalStateException(
                "Unsafe test database URL. Only a PostgreSQL database named placetrack_test is allowed."
        );
    }
}
