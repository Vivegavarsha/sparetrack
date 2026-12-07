package com.sparetrack;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
public class DataInitializer implements CommandLineRunner {

    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;

    public DataInitializer(
            JdbcTemplate jdbc,
            PasswordEncoder encoder) {
        this.jdbc = jdbc;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {

        String adminPassword = System.getenv("ADMIN_PASSWORD");
        String studentPassword = System.getenv("STUDENT_PASSWORD");

        // Create administrator account
        if (adminPassword != null && !adminPassword.isBlank()) {

            jdbc.update(
                """
                INSERT INTO users (username, password, role)
                VALUES (?, ?, ?)
              ON CONFLICT (username)
DO UPDATE SET password = EXCLUDED.password
WHERE users.role = 'ADMIN'
                """,
                "admin",
                encoder.encode(adminPassword),
                "ADMIN"
            );
        }

        // Create account for existing student ECE001
        if (studentPassword != null && !studentPassword.isBlank()) {

            jdbc.update(
                """
                INSERT INTO users
                (username, password, role, student_id)
                SELECT ?, ?, ?, id
                FROM students
                WHERE roll_no = ?
                ON CONFLICT DO NOTHING
                """,
                "ECE001",
                encoder.encode(studentPassword),
                "STUDENT",
                "ECE001"
            );
        }
    }
}