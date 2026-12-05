package com.sparetrack;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/student")
public class StudentDashboardController {

    private final UserRepository userRepository;
    private final IssueRepository issueRepository;

    public StudentDashboardController(
            UserRepository userRepository,
            IssueRepository issueRepository) {

        this.userRepository = userRepository;
        this.issueRepository = issueRepository;
    }

    @GetMapping("/issues")
    public List<Issue> getMyIssues(
            Authentication authentication) {

        User user = userRepository
            .findByUsername(authentication.getName())
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "User not found"
                )
            );

        if (user.studentId() == null) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Student account required"
            );
        }

        return issueRepository.findByStudentId(
            user.studentId()
        );
    }
}