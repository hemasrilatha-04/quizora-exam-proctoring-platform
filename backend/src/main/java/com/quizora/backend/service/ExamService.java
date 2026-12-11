package com.quizora.backend.service;

import com.quizora.backend.dto.ExamSubmissionRequest;
import com.quizora.backend.entity.*;
import com.quizora.backend.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class ExamService {

    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final ResultRepository resultRepository;

    public ExamService(
            ExamRepository examRepository,
            QuestionRepository questionRepository,
            UserRepository userRepository,
            ResultRepository resultRepository
    ) {
        this.examRepository = examRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.resultRepository = resultRepository;
    }

    public Exam createExam(Exam exam, String teacherEmail) {
        User teacher = userRepository.findByEmail(teacherEmail)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
        exam.setTeacher(teacher);
        return examRepository.save(exam);
    }

    public List<Exam> getExamsByTeacher(String teacherEmail) {
        User teacher = userRepository.findByEmail(teacherEmail)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
        return examRepository.findByTeacherIdOrderByCreatedAtDesc(teacher.getId());
    }

    public List<Exam> getAllAvailableExams() {
        return examRepository.findAllByOrderByCreatedAtDesc();
    }

    public Exam getExamById(Long examId) {
        return examRepository.findById(examId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
    }

    public void deleteExam(Long examId) {
        examRepository.deleteById(examId);
    }

    public Question addQuestion(Long examId, Question question) {
        Exam exam = getExamById(examId);
        question.setExam(exam);
        return questionRepository.save(question);
    }

    public void deleteQuestion(Long questionId) {
        questionRepository.deleteById(questionId);
    }

    public Result submitExam(Long examId, ExamSubmissionRequest request, String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Exam exam = getExamById(examId);

        if (resultRepository.existsByStudentIdAndExamId(student.getId(), examId)) {
            throw new RuntimeException("You have already submitted this examination!");
        }

        int calculatedScore = 0;
        Map<Long, String> submittedAnswers = request.getAnswers();

        if (submittedAnswers != null) {
            for (Question q : exam.getQuestions()) {
                String chosenOption = submittedAnswers.get(q.getId());
                if (chosenOption != null && chosenOption.equalsIgnoreCase(q.getCorrectOption())) {
                    calculatedScore += q.getMarks();
                }
            }
        }

        Result result = new Result();
        result.setStudent(student);
        result.setExam(exam);
        result.setScore(calculatedScore);
        result.setTotalMarks(exam.getTotalMarks());
        result.setPassed(calculatedScore >= exam.getPassingMarks());
        result.setTabSwitchCount(request.getTabSwitchCount() != null ? request.getTabSwitchCount() : 0);
        result.setSubmissionNote(request.getSubmissionNote());

        return resultRepository.save(result);
    }
}
