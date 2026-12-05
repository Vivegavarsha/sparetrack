package com.sparetrack;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/issues")
public class IssueController {
    private final IssueRepository repository;

    public IssueController(IssueRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Issue create(@RequestBody NewIssue request) {
        return repository.create(request);
    }
      @GetMapping
    public List<Issue> getAll() {
        return repository.findAll();
    }
    @PostMapping("/{id}/return")
    public Issue returnIssue(@PathVariable("id") int id) {
        return repository.returnIssue(id);
    }
    @GetMapping("/overdue")
    public List<Issue> getOverdue() {
        return repository.findOverdue();
    }
}
