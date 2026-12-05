package com.sparetrack;

import java.time.LocalDate;

public record Issue(
    int id,
    int studentId,
    int componentId,
    int quantity,
    LocalDate issuedOn,
    LocalDate dueOn,
    LocalDate returnedOn
) {}