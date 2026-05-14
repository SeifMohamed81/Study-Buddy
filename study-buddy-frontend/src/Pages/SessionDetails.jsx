import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const genderLabel = { mixed: "Mixed", male: "Males Only", female: "Females Only" };

const SessionDetails = () => {
  const { id }       = useParams();
  const { user }     = useAuth();
  const navigate     = useNavigate();
  const [session, setSession]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [joining, setJoining]       = useState(false);
  const [eligibility, setEligibility] = useState(null); // null | "allowed" | "denied"
  const [error, setError]           = useState("");

  // Fetch session data when the page loads
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await API.get(`/sessions/${id}`);
        setSession(res.data);
      } catch {
        setError("Failed to load session.");
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [id]);

  // Handle join button — checks eligibility on the backend
  const handleJoin = async () => {
    if (!user) { navigate("/login"); return; }
    setJoining(true);
    try {
      const res = await API.post(`/sessions/${id}/join`);
      setEligibility(res.data.eligible ? "allowed" : "denied");
    } catch {
      setEligibility("denied");
    } finally {
      setJoining(false);
    }
  };

  if (loading) return (
    <div className="page">
      <div className="spinner" />
      <p className="loading-text">Loading session...</p>
    </div>
  );

  if (error) return (
    <div className="page">
      <div className="container">
        <div className="alert alert-error">{error}</div>
      </div>
    </div>
  );

  if (!session) return null;

  const timeStr = session.time
    ? new Date(session.time).toLocaleString("en-US", {
        weekday: "long", year: "numeric", month: "long",
        day: "numeric", hour: "2-digit", minute: "2-digit",
      })
    : "Not specified";

  return (
    <div className="page">
      <div className="container">
        <div className="session-detail-card">

          <div className="animate-fadeInUp">
            <h1 className="section-title" style={{ marginBottom: "0.25rem" }}>
              {session.subject}
            </h1>
            <span className="badge badge-purple" style={{ marginBottom: "1.5rem", display: "inline-block" }}>
              {genderLabel[session.gender] || session.gender}
            </span>
          </div>

          <div className="divider" />

          {/* Session info — participants count only, no names shown for privacy */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", margin: "1.25rem 0" }}>
            <p style={{ color: "var(--text-secondary)" }}><strong>Time:</strong> {timeStr}</p>
            <p style={{ color: "var(--text-secondary)" }}><strong>Duration:</strong> {session.duration} minutes</p>
            <p style={{ color: "var(--text-secondary)" }}>
              <strong>Participants:</strong> {session.participants?.length ?? 0}
            </p>
          </div>

          <div className="divider" />

          {/* Join button — shown before the user clicks */}
          {eligibility === null && (
            <button
              className="btn btn-success btn-full animate-pulse-glow"
              onClick={handleJoin}
              disabled={joining}
              style={{ marginTop: "1rem" }}
            >
              {joining ? "Checking eligibility..." : "Join Session"}
            </button>
          )}

          {/* Eligible — show the meeting link */}
          {eligibility === "allowed" && (
            <div className="meeting-link-box">
              <span style={{ fontSize: "1.5rem" }}>link</span>
              <div>
                <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "0.25rem" }}>Meeting Link</p>
                <a href={session.link} target="_blank" rel="noopener noreferrer">
                  {session.link}
                </a>
              </div>
            </div>
          )}

          {/* Not eligible — show access denied message */}
          {eligibility === "denied" && (
            <div className="access-denied-box">
              <p style={{ fontWeight: 600, marginBottom: "0.25rem" }}>Access Denied</p>
              <p style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
                This session is restricted to {genderLabel[session.gender]}.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default SessionDetails;