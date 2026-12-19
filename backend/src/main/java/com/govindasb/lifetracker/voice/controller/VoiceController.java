package com.govindasb.lifetracker.voice.controller;

import com.govindasb.lifetracker.voice.dto.VoiceCommitRequest;
import com.govindasb.lifetracker.voice.dto.VoiceCommitResponse;
import com.govindasb.lifetracker.voice.dto.VoiceParseRequest;
import com.govindasb.lifetracker.voice.dto.VoiceParseResponse;
import com.govindasb.lifetracker.voice.dto.VoiceStatusResponse;
import com.govindasb.lifetracker.voice.service.VoiceCommitService;
import com.govindasb.lifetracker.voice.service.VoiceParsingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/voice")
public class VoiceController {

    private final VoiceParsingService parsingService;
    private final VoiceCommitService commitService;

    public VoiceController(VoiceParsingService parsingService, VoiceCommitService commitService) {
        this.parsingService = parsingService;
        this.commitService = commitService;
    }

    @GetMapping("/status")
    public VoiceStatusResponse status() {
        return parsingService.getStatus();
    }

    @PostMapping("/parse")
    public VoiceParseResponse parse(@Valid @RequestBody VoiceParseRequest request) {
        return parsingService.parseTranscript(request);
    }

    @PostMapping("/commit")
    public VoiceCommitResponse commit(@Valid @RequestBody VoiceCommitRequest request) {
        return commitService.commitAll(request);
    }
}
