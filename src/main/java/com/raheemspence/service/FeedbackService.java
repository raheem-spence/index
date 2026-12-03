package com.raheemspence.service;

import com.raheemspence.dto.request.FeedbackRequest;
import com.raheemspence.model.Feedback;
import com.raheemspence.model.User;
import com.raheemspence.repository.FeedbackRepository;
import com.raheemspence.repository.UserRepository;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.raheemspence.service.FeedbackMailer;



@Service
public class FeedbackService {
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final FeedbackMailer feedbackMailer;

    public FeedbackService(FeedbackRepository feedbackRepository,
                           UserRepository userRepository,
                           FeedbackMailer feedbackMailer) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
        this.feedbackMailer = feedbackMailer;

    }

    @Transactional
    public void submitFeedback(Long userId, FeedbackRequest request) {
        String message = request.message().trim();

        Feedback feedback = new Feedback();

        feedback.setUserId(userId);
        feedback.setMessage(message);
        feedbackRepository.save(feedback);


        String senderEmail = userRepository.findById(userId)
                .map(User::getEmail)
                .orElse("Unknown user");

        feedbackMailer.send(senderEmail, message); // runs in the background, doesn't block
    }
}
