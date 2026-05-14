import { useState, useEffect } from "react";
import SessionCard from "../components/SessionCard";
import API from "../services/api";

const Home = () => {
  const [sessions, setSessions]         = useState([]);
  const [search, setSearch]             = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState("");

  // Fetch all available sessions from the backend on page load
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await API.get("/sessions");
        setSessions(res.data);
      } catch {
        setError("Failed to load sessions. Make sure the server is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  // Filter sessions based on search input and gender selection
  const filtered = sessions.filter((s) => {
    const matchSearch = s.subject.toLowerCase().includes(search.toLowerCase());
    const matchGender = genderFilter === "all" || s.gender === genderFilter;
    return matchSearch && matchGender;
  });

  return (
    <div className="page">
      <div className="container">

        <div className="animate-fadeInUp">
          <h1 className="section-title" style={{
            fontFamily: "'Segoe UI', system-ui, sans-serif",
            fontSize: "2.2rem",
            fontWeight: 600,
            letterSpacing: "-0.5px"
          }}>
            Available Sessions
          </h1>
          <p className="section-subtitle">Pick a session and join a study group</p>
        </div>

        {/* Search and filter bar */}
        <div className="filter-bar animate-fadeInUp delay-100">
          <input
            type="text"
            className="form-input"
            placeholder="Search by subject..."
            style={{ flex: 2, minWidth: 200 }}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            style={{ flex: 1, minWidth: 150 }}
            onChange={(e) => setGenderFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="mixed">Mixed</option>
            <option value="male">Males</option>
            <option value="female">Females</option>
          </select>
        </div>

        {/* Show spinner while loading, error if failed, or the session cards */}
        {loading ? (
          <>
            <div className="spinner" />
            <p className="loading-text">Loading sessions...</p>
          </>
        ) : error ? (
          <div className="alert alert-error" style={{ marginTop: "2rem" }}>{error}</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <p>No sessions available right now</p>
          </div>
        ) : (
          <div className="sessions-grid">
            {filtered.map((session, i) => (
              <div key={session._id} className={`delay-${(i % 4 + 1) * 100}`}>
                <SessionCard session={session} />
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Home;