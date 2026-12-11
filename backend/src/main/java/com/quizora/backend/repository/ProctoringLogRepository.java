package com.quizora.backend.repository;

import com.quizora.backend.entity.ProctoringLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProctoringLogRepository extends JpaRepository<ProctoringLog, Long> {
    List<ProctoringLog> findByExamTeacherIdOrderByTimestampDesc(Long teacherId);
}
