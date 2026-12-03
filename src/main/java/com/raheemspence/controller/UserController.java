package com.raheemspence.controller;

import com.raheemspence.dto.response.UserResponse;
import com.raheemspence.service.UserService;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import com.raheemspence.service.UserService.UpdateProfileRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;


@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserResponse getCurrentUser(HttpSession httpSession) {
        Long userId = (Long) httpSession.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User is unauthorized"
            );
        }

        return userService.getCurrentUser(userId);
    }

    @PatchMapping("/profile")
    public UserResponse updateProfile(HttpSession httpSession, @Valid @RequestBody UpdateProfileRequest request) {
        Long userId = (Long) httpSession.getAttribute("userId");

        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User is unauthorized"
            );
        }

        return userService.updateProfile(userId, request);
    }
}
