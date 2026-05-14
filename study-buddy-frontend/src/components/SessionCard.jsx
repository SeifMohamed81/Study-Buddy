import { Link } from "react-router-dom";

// Labels and badge styles for each gender type
const genderLabel = { mixed: "Mixed", male: "Males Only", female: "Females Only" };
const genderBadge = { mixed: "badge-purple", male: "badge-green", female: "badge-red" };

const SessionCard = ({ session }) => {
  // Format the session time for display
  const timeStr = session.time
    ? new Date(session.time).toLocaleString("en-US", {
        weekday: "short", month: "short", day: "numeric",
        hour: "2-digit", minute: "2-digit",
      })
    : "Not specified";

  return (
    <div className="card animate-fadeInUp">

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
        <h3 className="card-title">{session.subject}</h3>
        <span className={`badge ${genderBadge[session.gender] || "badge-purple"}`}>
          {genderLabel[session.gender] || session.gender}
        </span>
      </div>

      <p className="card-meta">Time: {timeStr}</p>

      {session.duration && (
        <p className="card-meta" style={{ marginTop: "0.25rem" }}>
          Duration: {session.duration} min
        </p>
      )}

      <div className="divider" />

      <Link
        to={`/session/${session._id}`}
        className="btn btn-primary btn-full"
        style={{ marginTop: "0.5rem" }}
      >
        View Details
      </Link>

    </div>
  );
};

export default SessionCard;