package com.sparetrack;

import java.time.LocalDate;

public record NewIssue(
    int studentId,
    int componentId,
    int quantity,
    LocalDate dueOn
) {}