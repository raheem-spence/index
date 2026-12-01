package com.raheemspence.service;

import com.raheemspence.dto.request.FeedbackRequest;
import com.raheemspence.model.Feedback;
import com.raheemspence.repository.FeedbackRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeedbackService {
    private final FeedbackRepository feedbackRepository;

    public FeedbackService(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    @Transactional
    public void submitFeedback(Long userId, FeedbackRequest request) {
        Feedback feedback = new Feedback();

        feedback.setUserId(userId);
        feedback.setMessage(request.message().trim());
        feedbackRepository.save(feedback);
    }
}
