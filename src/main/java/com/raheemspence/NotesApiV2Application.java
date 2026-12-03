package com.raheemspence;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@EnableAsync
@EnableScheduling
@SpringBootApplication
public class NotesApiV2Application {

    public static void main(String[] args) {
        SpringApplication.run(NotesApiV2Application.class, args);
    }

}
