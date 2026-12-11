import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('exams');

  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [proctoringLogs, setProctoringLogs] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [questions, setQuestions] = useState([]);

  const [examForm, setExamForm] = useState({
    title: '',
    description: '',
    durationMinutes: 30,
    totalMarks: 100,
    passingMarks: 40,
  });

  const [questionForm, setQuestionForm] = useState({
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A',
    marks: 5,
  });

  const fetchTeacherData = async () => {
    try {
      const [examsRes, resultsRes, logsRes] = await Promise.all([
        api.get('/exams/teacher'),
        api.get('/results/teacher'),
        api.get('/proctoring/logs'),
      ]);
      setExams(examsRes.data);
      setResults(resultsRes.data);
      setProctoringLogs(logsRes.data);
    } catch (err) {
      console.error('Error loading teacher data:', err);
    }
  };

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const fetchQuestionsForExam = async (examId) => {
    setSelectedExamId(examId);
    if (!examId) {
      setQuestions([]);
      return;
    }
    try {
      const res = await api.get(`/exams/${examId}`);
      setQuestions(res.data.questions || []);
    } catch (err) {
      console.error('Error loading questions:', err);
    }
  };

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      await api.post('/exams', examForm);
      setExamForm({
        title: '',
        description: '',
        durationMinutes: 30,
        totalMarks: 100,
        passingMarks: 40,
      });
      fetchTeacherData();
      alert('Examination created successfully!');
    } catch (err) {
      alert('Failed to create examination.');
    }
  };

  const handleDeleteExam = async (examId) => {
    if (!window.confirm('Delete this examination and all its questions?')) return;
    try {
      await api.delete(`/exams/${examId}`);
      fetchTeacherData();
    } catch (err) {
      alert('Failed to delete examination.');
    }
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!selectedExamId) {
      alert('Please select an exam first.');
      return;
    }
    try {
      await api.post(`/exams/${selectedExamId}/questions`, questionForm);
      setQuestionForm({
        questionText: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctOption: 'A',
        marks: 5,
      });
      fetchQuestionsForExam(selectedExamId);
      alert('Question added!');
    } catch (err) {
      alert('Failed to add question.');
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    try {
      await api.delete(`/exams/questions/${questionId}`);
      fetchQuestionsForExam(selectedExamId);
    } catch (err) {
      alert('Failed to delete question.');
    }
  };
  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      {/* Teacher Header Banner */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
          color: '#ffffff',
          border: 'none',
        }}
      >
        <div>
          <span
            style={{
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: '#94a3b8',
            }}
          >
            Educator Control Center
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '4px' }}>
            Welcome, {user?.fullName}
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '0.9rem', marginTop: '4px' }}>
            {user?.email}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.08)', padding: '12px 18px', borderRadius: '8px' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{exams.length}</div>
            <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Total Exams</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.08)', padding: '12px 18px', borderRadius: '8px' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{results.length}</div>
            <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Submissions</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(239,68,68,0.2)', padding: '12px 18px', borderRadius: '8px' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fca5a5' }}>{proctoringLogs.length}</div>
            <div style={{ fontSize: '0.78rem', color: '#fecaca' }}>Proctoring Alerts</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {[
          { id: 'exams', label: 'My Exams' },
          { id: 'questions', label: 'Manage Questions' },
          { id: 'results', label: 'Student Results' },
          { id: 'proctoring', label: `Proctoring Alerts (${proctoringLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id ? 'btn btn-primary' : 'btn btn-outline'}
            style={{ backgroundColor: activeTab === tab.id ? 'var(--primary)' : '#ffffff' }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MY EXAMS */}
      {activeTab === 'exams' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '24px' }}>
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>
              Create New Examination
            </h3>
            <form onSubmit={handleCreateExam}>
              <div className="form-group">
                <label className="form-label">Exam Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Data Structures Mid-Term"
                  value={examForm.title}
                  onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows="2"
                  placeholder="Instructions or syllabus topics"
                  value={examForm.description}
                  onChange={(e) => setExamForm({ ...examForm, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label className="form-label">Duration (Mins)</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    value={examForm.durationMinutes}
                    onChange={(e) => setExamForm({ ...examForm, durationMinutes: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Total Marks</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    value={examForm.totalMarks}
                    onChange={(e) => setExamForm({ ...examForm, totalMarks: Number(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Pass Marks</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    value={examForm.passingMarks}
                    onChange={(e) => setExamForm({ ...examForm, passingMarks: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Publish Examination
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>
              Created Examinations
            </h3>
            {exams.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No examinations created yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {exams.map((exam) => (
                  <div
                    key={exam.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '14px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{exam.title}</div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                        {exam.durationMinutes} mins • Total: {exam.totalMarks} • Pass: {exam.passingMarks}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExam(exam.id)}
                      className="btn btn-danger"
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {/* TAB 2: MANAGE QUESTIONS */}
      {activeTab === 'questions' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '24px' }}>
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>
              Add Question to Exam
            </h3>
            <div className="form-group">
              <label className="form-label">Select Examination</label>
              <select
                className="form-input"
                value={selectedExamId}
                onChange={(e) => fetchQuestionsForExam(e.target.value)}
              >
                <option value="">-- Choose an Exam --</option>
                {exams.map((exam) => (
                  <option key={exam.id} value={exam.id}>
                    {exam.title}
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={handleAddQuestion}>
              <div className="form-group">
                <label className="form-label">Question Text</label>
                <textarea
                  className="form-input"
                  rows="2"
                  placeholder="Enter the question here..."
                  value={questionForm.questionText}
                  onChange={(e) => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                  required
                />
              </div>
              {['A', 'B', 'C', 'D'].map((opt) => (
                <div className="form-group" key={opt}>
                  <label className="form-label">Option {opt}</label>
                  <input
                    type="text"
                    className="form-input"
                    value={questionForm[`option${opt}`]}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, [`option${opt}`]: e.target.value })
                    }
                    required
                  />
                </div>
              ))}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">Correct Option</label>
                  <select
                    className="form-input"
                    value={questionForm.correctOption}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, correctOption: e.target.value })
                    }
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Marks</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    value={questionForm.marks}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, marks: Number(e.target.value) })
                    }
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Add Question
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '16px' }}>
              Questions in Selected Exam ({questions.length})
            </h3>
            {!selectedExamId ? (
              <p style={{ color: 'var(--text-muted)' }}>Select an exam from the left dropdown to view questions.</p>
            ) : questions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No questions added to this exam yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {questions.map((q, index) => (
                  <div
                    key={q.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      padding: '14px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <strong>
                        Q{index + 1}. {q.questionText}
                      </strong>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="btn btn-danger"
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        Remove
                      </button>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      A: {q.optionA} | B: {q.optionB} | C: {q.optionC} | D: {q.optionD}
                    </div>
                    <div style={{ marginTop: '6px' }}>
                      <span className="badge badge-success">Correct: {q.correctOption}</span>{' '}
                      <span className="badge badge-primary">{q.marks} Marks</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: STUDENT RESULTS */}
      {activeTab === 'results' && (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          {results.length === 0 ? (
            <p style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No student submissions recorded yet.
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: '#f8fafc' }}>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Student Name</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Exam</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Score</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Result</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Tab Switches</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 600 }}>{r.studentName}</td>
                    <td style={{ padding: '14px 20px' }}>{r.examTitle}</td>
                    <td style={{ padding: '14px 20px' }}>
                      {r.score} / {r.totalMarks}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span className={`badge ${r.passed ? 'badge-success' : 'badge-danger'}`}>
                        {r.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span className={`badge ${r.tabSwitchCount > 0 ? 'badge-danger' : 'badge-success'}`}>
                        {r.tabSwitchCount} Switches
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 4: PROCTORING ALERTS */}
      {activeTab === 'proctoring' && (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          {proctoringLogs.length === 0 ? (
            <p style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No suspicious proctoring alerts logged so far.
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: '#f8fafc' }}>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Student</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Exam</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Violation Type</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Warning #</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem' }}>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {proctoringLogs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 600 }}>{log.studentName}</td>
                    <td style={{ padding: '14px 20px' }}>{log.examTitle}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span className="badge badge-danger">{log.activityType}</span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>Warning {log.warningCount} / 3</td>
                    <td style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
