package com.raheemspence.service;

import com.raheemspence.dto.request.FeedbackRequest;
import com.raheemspence.model.Feedback;
import com.raheemspence.model.User;
import com.raheemspence.repository.FeedbackRepository;
import com.raheemspence.repository.UserRepository;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.mail.SimpleMailMessage;



@Service
public class FeedbackService {
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final JavaMailSender javaMailSender;

    public FeedbackService(FeedbackRepository feedbackRepository,
                           UserRepository userRepository,
                           JavaMailSender javaMailSender) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
        this.javaMailSender = javaMailSender;

    }

    @Transactional
    public void submitFeedback(Long userId, FeedbackRequest request) {
        Feedback feedback = new Feedback();

        feedback.setUserId(userId);
        feedback.setMessage(request.message().trim());
        feedbackRepository.save(feedback);

        User user = userRepository.findById(userId).orElse(null);


        try {
            String senderEmail = (user != null) ? user.getEmail() : "Unknown User";

            SimpleMailMessage simpleMailMessage = new SimpleMailMessage();
            simpleMailMessage.setTo("heem1284@gmail.com");
            simpleMailMessage.setSubject("New Index feedback from " + senderEmail);
            simpleMailMessage.setText("Feedback from " + senderEmail + ":\n\n" + request.message().trim());
            javaMailSender.send(simpleMailMessage);
        } catch (Exception e) {
            System.err.println("Failed to send feedback email: " + e.getMessage());
        }

    }
}
