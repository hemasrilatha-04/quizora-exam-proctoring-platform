package com.quizora.backend.controller;

import com.quizora.backend.dto.ProctoringRequest;
import com.quizora.backend.entity.ProctoringLog;
import com.quizora.backend.service.ProctoringService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/proctoring")
public class ProctoringController {

    private final ProctoringService proctoringService;

    public ProctoringController(ProctoringService proctoringService) {
        this.proctoringService = proctoringService;
    }

    @PostMapping("/log")
    public ResponseEntity<?> logActivity(@RequestBody ProctoringRequest request, Authentication auth) {
        proctoringService.logSuspiciousActivity(request, auth.getName());
        return ResponseEntity.ok(Map.of("message", "Proctoring alert recorded"));
    }

    @GetMapping("/logs")
    public ResponseEntity<List<Map<String, Object>>> getLogs(Authentication auth) {
        List<Map<String, Object>> response = proctoringService
                .getLogsForTeacher(auth.getName())
                .stream()
                .map(this::formatLog)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    private Map<String, Object> formatLog(ProctoringLog log) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", log.getId());
        map.put("studentName", log.getStudent().getFullName());
        map.put("examTitle", log.getExam().getTitle());
        map.put("activityType", log.getActivityType());
        map.put("warningCount", log.getWarningCount());
        map.put("timestamp", log.getTimestamp());
        return map;
    }
}
