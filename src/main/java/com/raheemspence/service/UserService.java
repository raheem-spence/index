package com.raheemspence.service;

import com.raheemspence.dto.response.UserResponse;
import com.raheemspence.model.User;
import com.raheemspence.repository.UserRepository;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService (UserRepository userRepository) {
        this.userRepository = userRepository;
    }


    // Request DTO for updating profile
    public record UpdateProfileRequest(
            @NotBlank(message = "First name is required")
            @Size(max = 50)
            String firstName,

            @NotBlank(message = "Last name is required")
            @Size(max = 50)
            String lastName
    ) {}

    // Update the profile
    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());

        User savedUser = userRepository.save(user);

        UserResponse userResponse = new UserResponse();

        userResponse.setFirstName(savedUser.getFirstName());
        userResponse.setLastName(savedUser.getLastName());
        userResponse.setId(savedUser.getId());
        userResponse.setEmail(savedUser.getEmail());

        return userResponse;
    }


    // Get Current User Logic
    public UserResponse getCurrentUser(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        String firstName = user.getFirstName();
        String lastName = user.getLastName();
        String email = user.getEmail();

        UserResponse userResponse = new UserResponse();
        userResponse.setFirstName(firstName);
        userResponse.setLastName(lastName);
        userResponse.setEmail(email);
        userResponse.setId(user.getId());

        return userResponse;
    }
}
