package com.quizora.backend.controller;

import com.quizora.backend.entity.Result;
import com.quizora.backend.entity.User;
import com.quizora.backend.repository.ResultRepository;
import com.quizora.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/results")
public class ResultController {

    private final ResultRepository resultRepository;
    private final UserRepository userRepository;

    public ResultController(ResultRepository resultRepository, UserRepository userRepository) {
        this.resultRepository = resultRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/student")
    public ResponseEntity<List<Map<String, Object>>> getStudentResults(Authentication auth) {
        User student = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        List<Map<String, Object>> response = resultRepository
                .findByStudentIdOrderBySubmittedAtDesc(student.getId())
                .stream()
                .map(this::formatResult)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/teacher")
    public ResponseEntity<List<Map<String, Object>>> getTeacherResults(Authentication auth) {
        User teacher = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        List<Map<String, Object>> response = resultRepository
                .findByExamTeacherIdOrderBySubmittedAtDesc(teacher.getId())
                .stream()
                .map(this::formatResult)
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    private Map<String, Object> formatResult(Result r) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", r.getId());
        map.put("examId", r.getExam().getId());
        map.put("examTitle", r.getExam().getTitle());
        map.put("studentName", r.getStudent().getFullName());
        map.put("score", r.getScore());
        map.put("totalMarks", r.getTotalMarks());
        map.put("passed", r.getPassed());
        map.put("tabSwitchCount", r.getTabSwitchCount());
        map.put("submittedAt", r.getSubmittedAt());
        return map;
    }
}
