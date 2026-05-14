const About = () => {
  return (
    <div className="page container about-page">
      <h1 className="section-title">About StudyBuddy</h1>

      <p className="section-subtitle">
        StudyBuddy is a collaborative learning platform that helps students connect through shared study sessions, making learning more interactive and effective.
      </p>

      <div className="card">
        <h2>How it works</h2>
        <ul>
          <li>Create a study session with your topic</li>
          <li>Other students can discover and join based on interest</li>
          <li>Study together in real-time using shared sessions</li>
        </ul>
      </div>

      <div className="card">
        <h2>Session Preferences</h2>
        <p>
          StudyBuddy allows users to set session preferences, including optional grouping settings, to ensure a comfortable and focused learning environment for everyone.
        </p>
      </div>

      <div className="card">
        <h2>Privacy & Safety</h2>
        <p>
          Respectful communication is required in all sessions. Any misuse or inappropriate behavior can be reported and reviewed by the system to maintain a safe learning space.
        </p>
      </div>
    </div>
  );
};

export default About;