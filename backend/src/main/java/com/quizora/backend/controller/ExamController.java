package com.quizora.backend.controller;

import com.quizora.backend.dto.ExamSubmissionRequest;
import com.quizora.backend.entity.Exam;
import com.quizora.backend.entity.Question;
import com.quizora.backend.entity.Result;
import com.quizora.backend.service.ExamService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private final ExamService examService;

    public ExamController(ExamService examService) {
        this.examService = examService;
    }

    @PostMapping
    public ResponseEntity<Exam> createExam(@RequestBody Exam exam, Authentication auth) {
        return ResponseEntity.ok(examService.createExam(exam, auth.getName()));
    }

    @GetMapping("/teacher")
    public ResponseEntity<List<Exam>> getTeacherExams(Authentication auth) {
        return ResponseEntity.ok(examService.getExamsByTeacher(auth.getName()));
    }

    @GetMapping("/student")
    public ResponseEntity<List<Exam>> getStudentExams() {
        return ResponseEntity.ok(examService.getAllAvailableExams());
    }

    @GetMapping("/{examId}")
    public ResponseEntity<Exam> getExamById(@PathVariable Long examId) {
        return ResponseEntity.ok(examService.getExamById(examId));
    }

    @DeleteMapping("/{examId}")
    public ResponseEntity<?> deleteExam(@PathVariable Long examId) {
        examService.deleteExam(examId);
        return ResponseEntity.ok(Map.of("message", "Exam deleted"));
    }

    @PostMapping("/{examId}/questions")
    public ResponseEntity<Question> addQuestion(@PathVariable Long examId, @RequestBody Question question) {
        return ResponseEntity.ok(examService.addQuestion(examId, question));
    }

    @DeleteMapping("/questions/{questionId}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long questionId) {
        examService.deleteQuestion(questionId);
        return ResponseEntity.ok(Map.of("message", "Question deleted"));
    }

    @PostMapping("/{examId}/submit")
    public ResponseEntity<?> submitExam(
            @PathVariable Long examId,
            @RequestBody ExamSubmissionRequest request,
            Authentication auth
    ) {
        try {
            Result result = examService.submitExam(examId, request, auth.getName());
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
