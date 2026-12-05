
package com.sparetrack;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentRepository repository;

    public StudentController(StudentRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student create(@RequestBody NewStudent student) {

        try {
            return repository.create(student);

        } catch (DuplicateKeyException e) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Roll number or username already exists"
            );
        }
    }

    @GetMapping
    public List<Student> getAll() {
        return repository.findAll();
    }
}
