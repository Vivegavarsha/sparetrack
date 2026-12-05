package com.sparetrack;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// What the user sends when adding a component
public record NewComponent(
        @NotBlank @Size(max = 100) String name,
        @NotNull @Min(0) Integer quantity) {
}
