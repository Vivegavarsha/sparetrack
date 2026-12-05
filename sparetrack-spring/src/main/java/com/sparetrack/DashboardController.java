package com.sparetrack;

import java.util.Map;
import java.time.LocalDate;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    private final JdbcTemplate jdbc;

    public DashboardController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {

        Long totalStudents = jdbc.queryForObject(
            "SELECT COUNT(*) FROM students",
            Long.class
        );

        Long totalComponents = jdbc.queryForObject(
            "SELECT COALESCE(SUM(total_qty), 0) FROM components",
            Long.class
        );

        Long availableComponents = jdbc.queryForObject(
            "SELECT COALESCE(SUM(available_qty), 0) FROM components",
            Long.class
        );

        Long activeIssues = jdbc.queryForObject(
            "SELECT COUNT(*) FROM issues WHERE returned_on IS NULL",
            Long.class
        );

        Long overdueIssues = jdbc.queryForObject(
            """
            SELECT COUNT(*) FROM issues
            WHERE due_on < ?
            AND returned_on IS NULL
            """,
            Long.class,
            LocalDate.now()
        );

        return Map.of(
            "totalStudents", totalStudents,
            "totalComponents", totalComponents,
            "availableComponents", availableComponents,
            "borrowedComponents",
                totalComponents - availableComponents,
            "activeIssues", activeIssues,
            "overdueIssues", overdueIssues
        );
    }
}