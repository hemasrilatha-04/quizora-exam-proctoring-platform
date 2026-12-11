package com.quizora.backend.repository;

import com.quizora.backend.entity.Result;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResultRepository extends JpaRepository<Result, Long> {
    List<Result> findByStudentIdOrderBySubmittedAtDesc(Long studentId);
    List<Result> findByExamTeacherIdOrderBySubmittedAtDesc(Long teacherId);
    boolean existsByStudentIdAndExamId(Long studentId, Long examId);
}
