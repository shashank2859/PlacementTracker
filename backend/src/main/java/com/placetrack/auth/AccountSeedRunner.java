package com.placetrack.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.Locale;

@Component
@ConditionalOnProperty(
        prefix = "bootstrap.seed",
        name = "enabled",
        havingValue = "true"
)
public class AccountSeedRunner implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final String recruiterEmail;
    private final String recruiterPassword;

    public AccountSeedRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${bootstrap.seed.admin.email:}") String adminEmail,
            @Value("${bootstrap.seed.admin.password:}") String adminPassword,
            @Value("${bootstrap.seed.recruiter.email:}") String recruiterEmail,
            @Value("${bootstrap.seed.recruiter.password:}") String recruiterPassword
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.recruiterEmail = recruiterEmail;
        this.recruiterPassword = recruiterPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!StringUtils.hasText(adminEmail)
                || !StringUtils.hasText(adminPassword)
                || !StringUtils.hasText(recruiterEmail)
                || !StringUtils.hasText(recruiterPassword)) {
            throw new IllegalStateException(
                    "Bootstrap seed is enabled but credentials are incomplete"
            );
        }

        seedAccount(adminEmail, adminPassword, UserRole.ADMIN);
        seedAccount(recruiterEmail, recruiterPassword, UserRole.RECRUITER);
    }

    private void seedAccount(
            String email,
            String password,
            UserRole expectedRole
    ) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        User existingUser = userRepository.findByEmail(normalizedEmail).orElse(null);
        if (existingUser != null) {
            if (existingUser.getRole() != expectedRole) {
                throw new IllegalStateException(
                        "Bootstrap account email already exists with a different role"
                );
            }
            return;
        }

        userRepository.save(
                new User(
                        normalizedEmail,
                        passwordEncoder.encode(password),
                        expectedRole
                )
        );
    }
}
