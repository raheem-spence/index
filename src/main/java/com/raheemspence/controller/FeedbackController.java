package com.raheemspence.controller;

import com.raheemspence.dto.request.FeedbackRequest;
import com.raheemspence.service.FeedbackService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @ResponseStatus(HttpStatus.CREATED)
    @PostMapping
    public void submitFeedback(HttpSession httpSession, @Valid @RequestBody FeedbackRequest request) {
        Long userId = (Long) httpSession.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "User is unauthorized"
            );
        }

        feedbackService.submitFeedback(userId, request);
    }
}
