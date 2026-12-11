package com.quizora.backend.service;

import com.quizora.backend.dto.ProctoringRequest;
import com.quizora.backend.entity.Exam;
import com.quizora.backend.entity.ProctoringLog;
import com.quizora.backend.entity.User;
import com.quizora.backend.repository.ExamRepository;
import com.quizora.backend.repository.ProctoringLogRepository;
import com.quizora.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProctoringService {

    private final ProctoringLogRepository proctoringLogRepository;
    private final UserRepository userRepository;
    private final ExamRepository examRepository;

    public ProctoringService(
            ProctoringLogRepository proctoringLogRepository,
            UserRepository userRepository,
            ExamRepository examRepository
    ) {
        this.proctoringLogRepository = proctoringLogRepository;
        this.userRepository = userRepository;
        this.examRepository = examRepository;
    }

    public ProctoringLog logSuspiciousActivity(ProctoringRequest request, String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Exam exam = examRepository.findById(request.getExamId())
                .orElseThrow(() -> new RuntimeException("Exam not found"));

        ProctoringLog log = new ProctoringLog();
        log.setStudent(student);
        log.setExam(exam);
        log.setActivityType(request.getActivityType());
        log.setWarningCount(request.getWarningCount());

        return proctoringLogRepository.save(log);
    }

    public List<ProctoringLog> getLogsForTeacher(String teacherEmail) {
        User teacher = userRepository.findByEmail(teacherEmail)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
        return proctoringLogRepository.findByExamTeacherIdOrderByTimestampDesc(teacher.getId());
    }
}

