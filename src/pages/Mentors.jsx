import { useEffect, useState } from "react";
import axios from "axios";

function Mentors() {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    axios
      .get("http://localhost:5000/api/mentors/match", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setMatches(res.data || []))
      .catch(() => setMatches([]));
  }, []);

  return (
    <div className="pro-card-elevated p-8">
      <h1 className="text-heading-3 mb-4">Mentor Matches</h1>
      {matches.length === 0 ? (
        <div className="text-body">No matches yet. Add a goal in your profile.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((m) => (
            <div key={m._id} className="pro-card p-4">
              <div className="text-heading-4 mb-1">{m.email}</div>
              <div className="text-body-small">Goals: {m.goals?.join(", ") || "—"}</div>
              <div className="text-body-small">Skills: {m.skills?.join(", ") || "—"}</div>
              <div className="text-caption mt-2">XP: {m.xpPoints ?? 0}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Mentors;


