package com.govindasb.lifetracker.diary.controller;

import com.govindasb.lifetracker.diary.dto.GoogleCalendarStatusDto;
import com.govindasb.lifetracker.diary.service.GoogleCalendarService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/integrations/google-calendar")
public class GoogleCalendarController {

    private final GoogleCalendarService googleCalendarService;

    public GoogleCalendarController(GoogleCalendarService googleCalendarService) {
        this.googleCalendarService = googleCalendarService;
    }

    @GetMapping("/status")
    public GoogleCalendarStatusDto status() {
        return googleCalendarService.getStatus();
    }

    @GetMapping("/callback")
    public ResponseEntity<Void> oauthCallback(
            @RequestParam(name = "code", required = false) String code,
            @RequestParam(name = "error", required = false) String error
    ) {
        String baseRedirect = googleCalendarService.getFrontendUrl();
        if (error != null || code == null || code.isBlank()) {
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(baseRedirect + "?tab=diary&gcal=error"))
                    .build();
        }
        try {
            googleCalendarService.handleAuthorizationCode(code);
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(baseRedirect + "?tab=diary&gcal=connected"))
                    .build();
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(baseRedirect + "?tab=diary&gcal=error"))
                    .build();
        }
    }

    @DeleteMapping("/disconnect")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void disconnect() {
        googleCalendarService.disconnect();
    }
}
