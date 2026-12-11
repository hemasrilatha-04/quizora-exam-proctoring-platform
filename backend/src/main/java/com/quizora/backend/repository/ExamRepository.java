package com.quizora.backend.repository;

import com.quizora.backend.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);
    List<Exam> findAllByOrderByCreatedAtDesc();
}
