import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const CreateSession = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    subject: "", time: "", duration: 60, gender: "mixed", link: "",
  });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate("/login"); return; }
    setError("");
    setLoading(true);
    try {
      // Calculate expiry time: session start time + duration in minutes
      const sessionTime = new Date(form.time);
      const expiresAt   = new Date(sessionTime.getTime() + Number(form.duration) * 60 * 1000);

      await API.post("/sessions", {
        subject:   form.subject,
        time:      form.time,
        duration:  form.duration,
        gender:    form.gender,
        link:      form.link,
        expiresAt: expiresAt.toISOString(),
      });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create session.");
    } finally {
      setLoading(false);
    }
  };

  // Show a message if the user is not logged in
  if (!user) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state">
            <div className="icon">locked</div>
            <p>You must be logged in to create a session.</p>
            <a href="/login" className="btn btn-primary" style={{ marginTop: "1rem" }}>Login</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card animate-fadeInUp" style={{ maxWidth: 520 }}>

        <h1 className="auth-title">Create a Study Session</h1>
        <p className="auth-subtitle">Set the session details and invite your peers</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input name="subject" className="form-input" placeholder="e.g. Math, Physics..." value={form.subject} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Start Time</label>
            <input name="time" type="datetime-local" className="form-input" value={form.time} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Duration (minutes)</label>
            <input name="duration" type="number" min="15" max="480" className="form-input" placeholder="e.g. 60" value={form.duration} onChange={handleChange} required />
            <small style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
              The session will automatically expire after this duration.
            </small>
          </div>
          <div className="form-group">
            <label className="form-label">Gender Restriction</label>
            <select name="gender" className="form-select" value={form.gender} onChange={handleChange}>
              <option value="mixed">Mixed (Everyone)</option>
              <option value="male">Males Only</option>
              <option value="female">Females Only</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Meeting Link</label>
            <input name="link" type="url" className="form-input" placeholder="https://meet.google.com/..." value={form.link} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Creating..." : "Create Session"}
          </button>
        </form>

      </div>
    </div>
  );
};

export default CreateSession;