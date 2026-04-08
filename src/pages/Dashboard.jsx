import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../components/AuthContext.jsx";
import Chatbot from "../components/Chatbot.jsx";
import axios from "axios";

function Dashboard() {
  const { user } = useAuth();
  const [progress, setProgress] = useState(0);
  const [courses, setCourses] = useState([]);
  const [milestones] = useState([
    { id: 1, label: "Finish 5 course modules", done: true },
    { id: 2, label: "Build a mini project", done: false },
    { id: 3, label: "Complete practice quiz", done: false },
  ]);
  const [xpPoints, setXpPoints] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      axios
        .get("http://localhost:5000/api/learning-path", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          if (response.data && response.data.modules) {
            setCourses(response.data.modules);
            const completed = response.data.modules.filter((m) => m.completed).length;
            const total = response.data.modules.length;
            const calculatedProgress = total > 0 ? Math.round((completed / total) * 100) : 0;
            setProgress(calculatedProgress);
          }
        })
        .catch((error) => {
          console.error("Error fetching learning path:", error);
        });

      axios
        .get("http://localhost:5000/api/progress", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          if (response.data) {
            setXpPoints(response.data.xpPoints || 0);
            setStreakDays(response.data.streakDays || 0);
          }
        })
        .catch((error) => {
          console.error("Error fetching user progress:", error);
        });

      // Ensure streak is updated for today's activity
      axios
        .post("http://localhost:5000/api/streak", {}, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          if (response.data) {
            setStreakDays(response.data.streakDays || 0);
          }
        })
        .catch((error) => {
          console.error("Error updating streak:", error);
        });

      axios
        .get("http://localhost:5000/api/leaderboard", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          setLeaderboard(response.data || []);
        })
        .catch((error) => {
          console.error("Error fetching leaderboard:", error);
        });
    }
  }, [user]);

  return (
    <div className="min-h-screen">
      {/* Global Navbar already rendered in App; no dashboard-specific navbar */}

      <div className="container-pro">
        <div className="space-y-8 py-8">
          {/* Welcome Header */}
          <div className="pro-card-elevated p-8">
            <div className="space-y-6">
              <div className="inline-flex items-center px-4 py-4 rounded-pro bg-blue-50 text-blue-700 text-body-small font-semibold">
                🎯 Learning Dashboard
              </div>
              <h1 className="text-heading-2">
                Welcome back,{" "}
                <span className="text-gradient-primary">
                  {user?.name || user?.email?.split("@")[0] || "Learner"}
                </span>
              </h1>
              <p className="text-body-large">
                Your personalized learning environment is ready. Track progress, 
                explore new content, and achieve your educational goals.
              </p>

              <div className="flex gap-4">
                <Link to="/learning-path" className="btn-primary">
                  Continue Learning
                </Link>
                <Link to="/ai-content" className="btn-outline">
                  AI Studio
                </Link>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid-pro-4 gap-6">
            {/* Progress Card */}
            <div className="pro-card-elevated p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-heading-4">Progress</h3>
                <div className="icon-container-secondary">
                  📈
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-heading-2 text-gradient-primary">{progress}%</span>
                  <span className="status-success">Complete</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
            </div>

            {/* XP Card */}
            <div className="pro-card-elevated p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-heading-4">Experience</h3>
                <div className="icon-container-accent">
                  ⭐
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-heading-2 text-gradient-accent">{xpPoints}</span>
                  <span className="status-warning">XP</span>
                </div>
                <div className="text-body-small bg-gray-50 p-3 rounded-pro">
                  Level {Math.floor(xpPoints / 100) + 1} • {100 - (xpPoints % 100)} XP to next
                </div>
              </div>
            </div>

            {/* Streak Card */}
            <div className="pro-card-elevated p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-heading-4">Streak</h3>
                <div className="icon-container-accent">
                  🔥
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-heading-2 text-gradient-accent">{streakDays}</span>
                  <span className="status-warning">Days</span>
                </div>
                <div className="text-body-small bg-gray-50 p-3 rounded-pro flex items-center gap-2">
                  <span>{streakDays > 0 ? "🔥" : "💤"}</span>
                  <span>{streakDays > 0 ? "Keep it up!" : "Start today!"}</span>
                </div>
                <div className="flex gap-1 mt-2">
                  <button 
                    className="btn-outline text-xs flex-1"
                    onClick={async () => {
                      const token = localStorage.getItem("authToken");
                      try {
                        const response = await axios.post("http://localhost:5000/api/streak", {}, {
                          headers: { Authorization: `Bearer ${token}` }
                        });
                        setStreakDays(response.data.streakDays || 0);
                        console.log("Streak updated:", response.data);
                      } catch (error) {
                        console.error("Manual streak update failed:", error);
                      }
                    }}
                  >
                    Update
                  </button>
                  <button 
                    className="btn-outline text-xs flex-1"
                    onClick={async () => {
                      const token = localStorage.getItem("authToken");
                      try {
                        const response = await axios.get("http://localhost:5000/api/current-streak", {
                          headers: { Authorization: `Bearer ${token}` }
                        });
                        setStreakDays(response.data.streakDays || 0);
                        console.log("Database streak:", response.data);
                        alert(`Database streak: ${response.data.streakDays}, XP: ${response.data.xpPoints}`);
                      } catch (error) {
                        console.error("Check database failed:", error);
                      }
                    }}
                  >
                    Check DB
                  </button>
                </div>
              </div>
            </div>

            {/* Achievements Card */}
            <div className="pro-card-elevated p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-heading-4">Achievements</h3>
                <div className="icon-container-secondary">
                  🏆
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-heading-2 text-gradient-secondary">{milestones.filter((m) => m.done).length}</span>
                  <span className="status-success">Unlocked</span>
                </div>
                <div className="text-body-small bg-gray-50 p-3 rounded-pro">
                  {milestones.length - milestones.filter((m) => m.done).length} more to unlock
                </div>
              </div>
            </div>
          </div>

          {/* Learning Path Modules */}
          <section className="pro-card-elevated p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-heading-3 text-gradient-primary mb-2">Your Learning Journey</h2>
                <p className="text-body">Continue where you left off and explore new modules</p>
              </div>
              <Link to="/learning-path" className="btn-secondary">
                View All Modules
              </Link>
            </div>
            
            <div className="grid-pro-3 gap-6">
              {courses && courses.length > 0 ? (
                courses.map((c, index) => (
                  <div
                    key={c.id || c._id}
                    className={`pro-card p-6 ${
                      c.completed ? "bg-green-50" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="icon-container-primary">
                        <span>{c.completed ? "✓" : "📚"}</span>
                      </div>
                      <span className={c.completed ? "status-success" : "status-warning"}>
                        {c.completed ? "Completed" : "In Progress"}
                      </span>
                    </div>
                    
                    <h3 className="text-heading-4 mb-3">{c.title}</h3>
                    <p className="text-body mb-4">{c.description}</p>
                    
                    <Link
                      to="/learning-path"
                      className={`text-body-small font-semibold ${
                        c.completed 
                          ? "text-green-600" 
                          : "text-blue-600"
                      }`}
                    >
                      {c.completed ? "Review Module" : "Continue Learning"} →
                    </Link>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center py-12">
                  <div className="icon-container bg-gray-100 text-gray-400 mx-auto mb-4">
                    📚
                  </div>
                  <h3 className="text-heading-4 mb-2">No Learning Path Yet</h3>
                  <p className="text-body mb-4">Start your journey with our AI-recommended courses!</p>
                  <Link to="/learning-path" className="btn-primary">
                    Explore Courses
                  </Link>
                </div>
              )}
            </div>
          </section>

          {/* Milestones & Leaderboard */}
          <div className="grid-pro-2 gap-8">
            {/* Milestones */}
            <section className="pro-card-elevated p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-heading-4 text-gradient-primary">Milestones</h2>
                  <p className="text-body-small">Track your achievements</p>
                </div>
                <div className="icon-container-secondary">
                  🎯
                </div>
              </div>
              
              <div className="space-y-3">
                {milestones.map((m, index) => (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between p-4 rounded-pro border-pro ${
                      m.done ? "bg-green-50" : "bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-pro flex items-center justify-center text-white text-body-small font-bold ${
                        m.done ? "bg-gradient-success" : "bg-gray-400"
                      }`}>
                        {m.done ? "✓" : index + 1}
                      </div>
                      <span className="text-body font-medium">{m.label}</span>
                    </div>
                    <span className={m.done ? "status-success" : "status-warning"}>
                      {m.done ? "Completed" : "In Progress"}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Leaderboard */}
            <section className="pro-card-elevated p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-heading-4 text-gradient-primary">Leaderboard</h2>
                  <p className="text-body-small">Top performers this month</p>
                </div>
                <div className="icon-container-accent">
                  🏅
                </div>
              </div>
              
              <div className="space-y-3">
                {leaderboard.length > 0 ? leaderboard.map((user, index) => (
                  <div
                    key={user._id}
                    className={`flex items-center justify-between p-4 rounded-pro border-pro ${
                      index < 3 ? "bg-yellow-50" : "bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-pro flex items-center justify-center font-bold text-white text-body-small ${
                        index === 0 ? "bg-yellow-500" :
                        index === 1 ? "bg-gray-400" :
                        index === 2 ? "bg-yellow-600" : "bg-gray-400"
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <div className="text-body font-semibold">{user.email.split('@')[0]}</div>
                        <div className="text-caption">Level {Math.floor(user.xpPoints / 100) + 1}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-body font-bold">{user.xpPoints}</div>
                      <div className="text-caption">XP</div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-8">
                    <div className="icon-container bg-gray-100 text-gray-400 mx-auto mb-4">
                      👥
                    </div>
                    <p className="text-body">No leaderboard data yet</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      <Chatbot />
    </div>
  );
}

export default Dashboard;