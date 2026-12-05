package com.sparetrack;

public record User(
    int id,
    String username,
    String password,
    String role,
    Integer studentId
) {}
