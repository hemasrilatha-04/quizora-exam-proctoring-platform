import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const ExamRoomPage = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [warnings, setWarnings] = useState(0);
  const [warningMessage, setWarningMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const isSubmittedRef = useRef(false);
  const warningsRef = useRef(0);

  // Fetch Exam & Questions
  useEffect(() => {
    const fetchExam = async () => {
      try {
        const res = await api.get(`/exams/${examId}`);
        setExam(res.data);
        setQuestions(res.data.questions || []);
        setTimeLeft(res.data.durationMinutes * 60);
      } catch (err) {
        alert('Failed to load examination.');
        navigate('/student/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchExam();
  }, [examId, navigate]);

  // Submit Exam Function
  const handleSubmitExam = useCallback(
    async (autoReason = null) => {
      if (isSubmittedRef.current) return;
      isSubmittedRef.current = true;
      setSubmitting(true);

      try {
        await api.post(`/exams/${examId}/submit`, {
          answers,
          tabSwitchCount: warningsRef.current,
          submissionNote: autoReason || 'Submitted by student',
        });
        navigate('/student/dashboard', {
          state: { message: 'Examination submitted successfully!' },
        });
      } catch (err) {
        isSubmittedRef.current = false;
        setSubmitting(false);
        alert('Error submitting exam. Please try again.');
      }
    },
    [answers, examId, navigate]
  );

  // Countdown Timer
  useEffect(() => {
    if (timeLeft === null || isSubmittedRef.current) return;

    if (timeLeft <= 0) {
      handleSubmitExam('Time expired - Auto-submitted');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, handleSubmitExam]);

  // Proctoring Monitor: Tab Switching & Window Focus Loss
  useEffect(() => {
    if (!exam) return;

    const recordSuspiciousActivity = async (activityType) => {
      if (isSubmittedRef.current) return;

      warningsRef.current += 1;
      const newCount = warningsRef.current;
      setWarnings(newCount);
      setWarningMessage(
        `PROCTORING ALERT (${newCount}/3): ${activityType} detected! This incident has been logged for your teacher.`
      );

      try {
        await api.post('/proctoring/log', {
          examId: Number(examId),
          activityType,
          warningCount: newCount,
        });
      } catch (err) {
        console.error('Failed to send proctoring log:', err);
      }

      if (newCount >= 3) {
        alert('Maximum proctoring warnings (3) exceeded! Your exam is being auto-submitted.');
        handleSubmitExam('Auto-submitted due to repeated tab switching / focus loss');
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordSuspiciousActivity('Tab Switch / Minimized Browser');
      }
    };

    const handleWindowBlur = () => {
      recordSuspiciousActivity('Window Focus Lost');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [exam, examId, handleSubmitExam]);
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        Loading Examination Room...
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="container" style={{ padding: '24px 20px', maxWidth: '900px' }}>
      {warningMessage && (
        <div
          style={{
            backgroundColor: 'var(--danger-bg)',
            border: '1px solid var(--danger)',
            color: '#991b1b',
            padding: '14px 18px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>{warningMessage}</span>
          <button
            type="button"
            onClick={() => setWarningMessage('')}
            style={{ background: 'transparent', color: '#991b1b', fontWeight: 700 }}
          >
            Dismiss
          </button>
        </div>
      )}

      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          padding: '16px 24px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{exam?.title}</h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Proctoring Active • Warnings: {warnings} / 3
          </span>
        </div>

        <div
          style={{
            backgroundColor: timeLeft < 60 ? 'var(--danger-bg)' : 'var(--primary-light)',
            color: timeLeft < 60 ? 'var(--danger)' : 'var(--primary)',
            padding: '10px 18px',
            borderRadius: '8px',
            fontWeight: 700,
            fontSize: '1.2rem',
          }}
        >
          {formatTime(timeLeft)}
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          No questions have been added to this examination yet.
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '20px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '16px',
              fontSize: '0.875rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span>Marks: {currentQuestion.marks}</span>
          </div>

          <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '20px' }}>
            {currentQuestion.questionText}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {['A', 'B', 'C', 'D'].map((optionKey) => {
              const optionValue = currentQuestion[`option${optionKey}`];
              const isSelected = answers[currentQuestion.id] === optionKey;

              return (
                <label
                  key={optionKey}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 16px',
                    borderRadius: '8px',
                    border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                    backgroundColor: isSelected ? 'var(--primary-light)' : '#ffffff',
                    cursor: 'pointer',
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    checked={isSelected}
                    onChange={() =>
                      setAnswers({ ...answers, [currentQuestion.id]: optionKey })
                    }
                  />
                  <span>
                    <strong>{optionKey}.</strong> {optionValue}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {questions.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-outline"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((prev) => prev - 1)}
          >
            Previous
          </button>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {questions.map((q, idx) => (
              <button
                type="button"
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  backgroundColor:
                    idx === currentIndex
                      ? 'var(--primary)'
                      : answers[q.id]
                      ? 'var(--success-bg)'
                      : '#e2e8f0',
                  color:
                    idx === currentIndex
                      ? '#ffffff'
                      : answers[q.id]
                      ? 'var(--success)'
                      : 'var(--text-main)',
                }}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={isLastQuestion ? 'btn btn-success' : 'btn btn-primary'}
            disabled={submitting}
            onClick={() =>
              isLastQuestion
                ? handleSubmitExam()
                : setCurrentIndex((prev) => prev + 1)
            }
          >
            {isLastQuestion ? (submitting ? 'Submitting...' : 'Submit Exam') : 'Next'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ExamRoomPage;
