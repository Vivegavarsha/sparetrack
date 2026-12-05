package com.sparetrack;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/components")
public class ComponentController {

    private final ComponentRepository components;

    public ComponentController(ComponentRepository components) {
        this.components = components;
    }

    @GetMapping
    public List<LabComponent> list() {
        return components.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LabComponent add(@Valid @RequestBody NewComponent request) {
        return components.add(request.name().trim(), request.quantity());
    }

    @ExceptionHandler(DuplicateKeyException.class)
    public ProblemDetail duplicate() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, "That component already exists");
    }
}
