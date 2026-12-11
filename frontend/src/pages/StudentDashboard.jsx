import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [exams, setExams] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [examsRes, resultsRes] = await Promise.all([
          api.get('/exams/student'),
          api.get('/results/student'),
        ]);
        setExams(examsRes.data);
        setResults(resultsRes.data);
      } catch (err) {
        setError('Unable to load dashboard data right now. Make sure the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const completedExamIds = new Set(results.map((r) => r.examId));
  const availableExams = exams.filter((exam) => !completedExamIds.has(exam.id));

  return (
    <div className="container" style={{ padding: '32px 20px' }}>
      {/* Header & Profile Banner */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '28px',
          background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)',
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
              opacity: 0.85,
            }}
          >
            Student Portal
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '4px' }}>
            Welcome, {user?.fullName}
          </h1>
          <p style={{ opacity: 0.9, fontSize: '0.925rem', marginTop: '4px' }}>
            {user?.email}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.12)', padding: '12px 20px', borderRadius: '8px' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{availableExams.length}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Available Exams</div>
          </div>
          <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.12)', padding: '12px 20px', borderRadius: '8px' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{results.length}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Completed</div>
          </div>
        </div>
      </div>

      {error && (
        <div
          style={{
            backgroundColor: 'var(--warning-bg)',
            color: '#92400e',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '24px',
            fontSize: '0.9rem',
            border: '1px solid #fde68a',
          }}
        >
          {error}
        </div>
      )}

      {/* Available Examinations */}
      <section style={{ marginBottom: '36px' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px' }}>
          Available Examinations
        </h2>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>Loading examinations...</p>
        ) : availableExams.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '36px' }}>
            No pending examinations right now. Check back later!
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: '20px',
            }}
          >
            {availableExams.map((exam) => (
              <div key={exam.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="badge badge-primary">{exam.durationMinutes} Mins</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                      Total Marks: {exam.totalMarks}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>
                    {exam.title}
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
                    {exam.description || 'Complete all multiple-choice questions within the allotted time.'}
                  </p>
                </div>

                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Pass Marks: {exam.passingMarks}
                  </span>
                  <button
                    onClick={() => navigate(`/student/exam/${exam.id}`)}
                    className="btn btn-primary"
                    style={{ padding: '8px 16px' }}
                  >
                    Start Exam
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Completed Examinations & Results */}
      <section>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '16px' }}>
          Examination History & Results
        </h2>

        {results.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
            You haven&apos;t completed any exams yet.
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: '#f8fafc' }}>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Exam Title</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Score</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Status</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Proctoring Warnings</th>
                  <th style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {results.map((res) => (
                  <tr key={res.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 600 }}>{res.examTitle}</td>
                    <td style={{ padding: '14px 20px' }}>
                      {res.score} / {res.totalMarks}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span className={`badge ${res.passed ? 'badge-success' : 'badge-danger'}`}>
                        {res.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span className={`badge ${res.tabSwitchCount > 0 ? 'badge-warning' : 'badge-success'}`}>
                        {res.tabSwitchCount} Alerts
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {new Date(res.submittedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default StudentDashboard;
