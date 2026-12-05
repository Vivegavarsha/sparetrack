package com.sparetrack;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {
     private final JdbcTemplate jdbc;

    public UserRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<User> findByUsername(String username) {

        List<User> users = jdbc.query(
            """
            SELECT id, username, password, role, student_id
            FROM users
            WHERE username = ?
            """,
            (rs, rowNum) -> new User(
                rs.getInt("id"),
                rs.getString("username"),
                rs.getString("password"),
                rs.getString("role"),
                rs.getObject("student_id", Integer.class)
            ),
            username
        );

        return users.stream().findFirst();
    }
}
