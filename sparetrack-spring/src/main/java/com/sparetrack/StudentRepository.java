
package com.sparetrack;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Locale;
import java.nio.charset.StandardCharsets;

@Repository
public class StudentRepository {

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;

    public StudentRepository(
        JdbcTemplate jdbc,
        PasswordEncoder passwordEncoder
    ) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public Student create(NewStudent student) {

        if (student.rollNo() == null ||
            student.rollNo().isBlank() ||
            student.name() == null ||
            student.name().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Name and roll number are required"
            );
        }

        if (student.password() == null ||
            student.password().length() < 8 ||
            student.password().getBytes(
                StandardCharsets.UTF_8
            ).length > 72) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password must contain at least 8 characters and at most 72 UTF-8 bytes"
            );
        }

        String rollNo = student.rollNo()
            .trim()
            .toUpperCase(Locale.ROOT);

        String name = student.name().trim();

        if (rollNo.length() > 20 ||
            name.length() > 100) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Name or roll number is too long"
            );
        }

        Student createdStudent = jdbc.queryForObject(
            """
            INSERT INTO students (roll_no, name)
            VALUES (?, ?)
            RETURNING id, roll_no, name
            """,
            (rs, rowNum) -> new Student(
                rs.getInt("id"),
                rs.getString("roll_no"),
                rs.getString("name")
            ),
            rollNo,
            name
        );

        String hashedPassword =
            passwordEncoder.encode(student.password());

        jdbc.update(
            """
            INSERT INTO users
            (username, password, role, student_id)
            VALUES (?, ?, ?, ?)
            """,
            rollNo,
            hashedPassword,
            "STUDENT",
            createdStudent.id()
        );

        return createdStudent;
    }

    public List<Student> findAll() {
        return jdbc.query(
            "SELECT * FROM students ORDER BY id",
            (rs, rowNum) -> new Student(
                rs.getInt("id"),
                rs.getString("roll_no"),
                rs.getString("name")
            )
        );
    }
}
