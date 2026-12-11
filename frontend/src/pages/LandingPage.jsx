import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div>
      {/* Hero Section */}
      <section
        style={{
          padding: '80px 20px',
          textAlign: 'center',
          background: 'linear-gradient(180deg, #eef2ff 0%, #f8fafc 100%)',
        }}
      >
        <div className="container" style={{ maxWidth: '820px' }}>
          <span className="badge badge-primary" style={{ marginBottom: '16px', fontSize: '0.85rem' }}>
            Smart Examination & Proctoring Platform
          </span>
          <h1
            style={{
              fontSize: '3rem',
              fontWeight: 700,
              lineHeight: 1.15,
              color: 'var(--secondary)',
              marginBottom: '20px',
            }}
          >
            Smarter Exams. <span style={{ color: 'var(--primary)' }}>Fairer Assessments.</span>
          </h1>
          <p
            style={{
              fontSize: '1.15rem',
              color: 'var(--text-muted)',
              marginBottom: '36px',
              lineHeight: 1.6,
            }}
          >
            Quizora empowers educators to create, schedule, and monitor secure online assessments
            with automated grading and real-time browser proctoring alerts.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
              Create Free Account
            </Link>
            <Link to="/login" className="btn btn-outline" style={{ padding: '14px 28px', fontSize: '1rem', backgroundColor: '#fff' }}>
              Sign In to Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section className="container" style={{ padding: '60px 20px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
          }}
        >
          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', color: 'var(--primary)' }}>
              Automated Exam Engine
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Timed multiple-choice examinations with instant auto-submission, question navigation,
              and immediate score calculation.
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', color: 'var(--primary)' }}>
              Real-Time Proctoring
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Detects tab switching and window focus loss, issuing instant warnings to students and
              logging alerts for teachers.
            </p>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', color: 'var(--primary)' }}>
              Role-Based Dashboards
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Dedicated workspaces for Teachers to manage exams and analytics, and Students to track
              upcoming tests and results.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;


