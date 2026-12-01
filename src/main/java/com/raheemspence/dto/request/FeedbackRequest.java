package com.raheemspence.dto.request;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FeedbackRequest (
        @NotBlank(message = "Feedback message cannot be empty")
        @Size(max = 2000, message = "Feedback cannot exceed 2000 characters")
        String message
) {}
