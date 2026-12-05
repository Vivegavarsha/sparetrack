package com.sparetrack;

import java.time.LocalDate;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Repository
public class IssueRepository {

    private final JdbcTemplate jdbc;

    public IssueRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public Issue create(NewIssue request) {

        if (request.quantity() <= 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Quantity must be greater than zero"
            );
        }

        if (request.dueOn() == null ||
            request.dueOn().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid due date"
            );
        }

        Boolean studentExists = jdbc.queryForObject(
            "SELECT EXISTS (SELECT 1 FROM students WHERE id = ?)",
            Boolean.class,
            request.studentId()
        );

        if (!Boolean.TRUE.equals(studentExists)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Student not found"
            );
        }

        Boolean componentExists = jdbc.queryForObject(
            "SELECT EXISTS (SELECT 1 FROM components WHERE id = ?)",
            Boolean.class,
            request.componentId()
        );

        if (!Boolean.TRUE.equals(componentExists)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Component not found"
            );
        }

        int updated = jdbc.update(
            """
            UPDATE components
            SET available_qty = available_qty - ?
            WHERE id = ? AND available_qty >= ?
            """,
            request.quantity(),
            request.componentId(),
            request.quantity()
        );

        if (updated == 0) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Insufficient available stock"
            );
        }

        return jdbc.queryForObject(
            """
            INSERT INTO issues
            (student_id, component_id, quantity, issued_on, due_on)
            VALUES (?, ?, ?, ?, ?)
            RETURNING *
            """,
            (rs, rowNum) -> new Issue(
                rs.getInt("id"),
                rs.getInt("student_id"),
                rs.getInt("component_id"),
                rs.getInt("quantity"),
                rs.getObject("issued_on", LocalDate.class),
                rs.getObject("due_on", LocalDate.class),
                rs.getObject("returned_on", LocalDate.class)
            ),
            request.studentId(),
            request.componentId(),
            request.quantity(),
            LocalDate.now(),
            request.dueOn()
        );
    }

    // Retrieve all issue records
    public List<Issue> findAll() {

        return jdbc.query(
            "SELECT * FROM issues ORDER BY id DESC",
            (rs, rowNum) -> new Issue(
                rs.getInt("id"),
                rs.getInt("student_id"),
                rs.getInt("component_id"),
                rs.getInt("quantity"),
                rs.getObject("issued_on", LocalDate.class),
                rs.getObject("due_on", LocalDate.class),
                rs.getObject("returned_on", LocalDate.class)
            )
        );
    }
    @Transactional
public Issue returnIssue(int id) {

    List<Issue> records = jdbc.query(
        "SELECT * FROM issues WHERE id = ? FOR UPDATE",
        (rs, rowNum) -> new Issue(
            rs.getInt("id"),
            rs.getInt("student_id"),
            rs.getInt("component_id"),
            rs.getInt("quantity"),
            rs.getObject("issued_on", LocalDate.class),
            rs.getObject("due_on", LocalDate.class),
            rs.getObject("returned_on", LocalDate.class)
        ),
        id
    );

    if (records.isEmpty()) {
        throw new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Issue not found"
        );
    }

    Issue issue = records.get(0);

    if (issue.returnedOn() != null) {
        throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Component already returned"
        );
    }

    jdbc.update(
        """
        UPDATE components
        SET available_qty = available_qty + ?
        WHERE id = ?
        """,
        issue.quantity(),
        issue.componentId()
    );

    LocalDate returnedOn = LocalDate.now();

    jdbc.update(
        "UPDATE issues SET returned_on = ? WHERE id = ?",
        returnedOn,
        id
    );

    return new Issue(
        issue.id(),
        issue.studentId(),
        issue.componentId(),
        issue.quantity(),
        issue.issuedOn(),
        issue.dueOn(),
        returnedOn
    );
}
public List<Issue> findOverdue() {

    return jdbc.query(
        """
        SELECT * FROM issues
        WHERE due_on < ?
        AND returned_on IS NULL
        ORDER BY due_on ASC
        """,
        (rs, rowNum) -> new Issue(
            rs.getInt("id"),
            rs.getInt("student_id"),
            rs.getInt("component_id"),
            rs.getInt("quantity"),
            rs.getObject("issued_on", LocalDate.class),
            rs.getObject("due_on", LocalDate.class),
            rs.getObject("returned_on", LocalDate.class)
        ),
        LocalDate.now()
    );
}
public List<Issue> findByStudentId(int studentId) {

    return jdbc.query(
        """
        SELECT * FROM issues
        WHERE student_id = ?
        ORDER BY id DESC
        """,
        (rs, rowNum) -> new Issue(
            rs.getInt("id"),
            rs.getInt("student_id"),
            rs.getInt("component_id"),
            rs.getInt("quantity"),
            rs.getObject("issued_on", LocalDate.class),
            rs.getObject("due_on", LocalDate.class),
            rs.getObject("returned_on", LocalDate.class)
        ),
        studentId
    );
}

}