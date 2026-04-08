import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../components/AuthContext.jsx";
import Chatbot from "../components/Chatbot.jsx";
import axios from "axios";

function Dashboard() {
  const { user, logout } = useAuth();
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
  const [playingModuleId, setPlayingModuleId] = useState(null);
  const [loadingAudioId, setLoadingAudioId] = useState(null);

  const handleListen = async (e, module) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent card click

    // Stop if playing this one
    if (playingModuleId === module._id) {
      window.speechSynthesis.cancel();
      setPlayingModuleId(null);
      return;
    }

    try {
      setLoadingAudioId(module._id);
      const token = localStorage.getItem("authToken");
      console.log("Generating podcast for:", module.title);

      const res = await axios.post("http://localhost:5000/api/generate-podcast",
        { title: module.title, description: module.description },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("Script received, length:", res.data.script.length);

      if (!window.speechSynthesis) {
        alert("Text-to-Speech not supported in this browser.");
        setLoadingAudioId(null);
        return;
      }

      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(res.data.script);
      utterance.onstart = () => {
        setLoadingAudioId(null);
        setPlayingModuleId(module._id);
      };
      utterance.onend = () => {
        setPlayingModuleId(null);
      };
      utterance.onerror = (err) => {
        console.error("Speech error:", err);
        setPlayingModuleId(null);
        setLoadingAudioId(null);
      };

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("Podcast failed", e);
      const errorMsg = e.response?.data?.error || e.message || "Unknown error";
      alert(`Failed to play audio: ${errorMsg}`);
      setPlayingModuleId(null);
      setLoadingAudioId(null);
    }
  };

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
          if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            logout();
          }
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
          if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            logout();
          }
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
          // Not critical to logout here, but consistent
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
  }, [user, logout]);

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container-pro mx-auto space-y-8">
        {/* Welcome Header */}
        <div className="glass-card p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm font-medium">
              <span className="mr-2">🎯</span> Learning Dashboard
            </div>

            <div className="max-w-2xl">
              <h1 className="text-4xl font-heading font-bold text-white mb-4">
                Welcome back, <span className="text-gradient-primary">{user?.name || user?.email?.split("@")[0] || "Learner"}</span>
              </h1>
              <p className="text-surface-300 text-lg leading-relaxed">
                Your personalized learning environment is ready. Track progress,
                explore new content, and achieve your educational goals.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/learning-path" className="btn-primary">
                Continue Learning
              </Link>
              <Link to="/ai-content" className="btn-secondary">
                AI Studio
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Progress Card */}
          <div className="glass-card p-6 hover:-translate-y-1 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-surface-200 font-medium">Progress</h3>
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400">
                📈
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <span className="text-3xl font-heading font-bold text-white">{progress}%</span>
                <span className="text-xs font-medium text-teal-400 bg-teal-500/10 px-2 py-1 rounded-lg">On Track</span>
              </div>
              <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-teal-400 to-teal-600 rounded-full" style={{ width: `${progress}%` }}></div>
              </div>
            </div>
          </div>

          {/* XP Card */}
          <div className="glass-card p-6 hover:-translate-y-1 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-surface-200 font-medium">Experience</h3>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                ⭐
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-3xl font-heading font-bold text-white">{xpPoints}</span>
                <span className="text-xs font-medium text-amber-400 bg-amber-500/10 px-2 py-1 rounded-lg">Level {Math.floor(xpPoints / 100) + 1}</span>
              </div>
              <div className="text-xs text-surface-400">
                {100 - (xpPoints % 100)} XP to next level
              </div>
            </div>
          </div>

          {/* Streak Card */}
          <div className="glass-card p-6 hover:-translate-y-1 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-surface-200 font-medium">Streak</h3>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400">
                🔥
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-3xl font-heading font-bold text-white">{streakDays}</span>
                <span className="text-xs font-medium text-rose-400 bg-rose-500/10 px-2 py-1 rounded-lg">Days</span>
              </div>
              <div className="text-xs text-surface-400 flex items-center gap-2">
                <span>{streakDays > 0 ? "Keep it up!" : "Start today!"}</span>
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  className="text-xs px-3 py-1.5 rounded-lg bg-surface-800 hover:bg-surface-700 text-surface-300 transition-colors flex-1"
                  onClick={async () => {
                    const token = localStorage.getItem("authToken");
                    try {
                      const response = await axios.post("http://localhost:5000/api/streak", {}, {
                        headers: { Authorization: `Bearer ${token}` }
                      });
                      setStreakDays(response.data.streakDays || 0);
                    } catch (error) {
                      console.error("Manual streak update failed:", error);
                    }
                  }}
                >
                  Update
                </button>
              </div>
            </div>
          </div>

          {/* Achievements Card */}
          <div className="glass-card p-6 hover:-translate-y-1 transition-transform">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-surface-200 font-medium">Achievements</h3>
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400">
                🏆
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <span className="text-3xl font-heading font-bold text-white">{milestones.filter((m) => m.done).length}</span>
                <span className="text-xs font-medium text-brand-400 bg-brand-500/10 px-2 py-1 rounded-lg">Unlocked</span>
              </div>
              <div className="text-xs text-surface-400">
                {milestones.length - milestones.filter((m) => m.done).length} more to unlock
              </div>
            </div>
          </div>
        </div>

        {/* Learning Path Modules */}
        <section className="glass-panel p-8 rounded-2xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-heading font-bold text-white mb-2">Your Learning Journey</h2>
              <p className="text-surface-400">Continue where you left off and explore new modules</p>
            </div>
            <Link to="/learning-path" className="btn-secondary">
              View All Modules
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses && courses.length > 0 ? (
              courses.map((c, index) => (
                <div
                  key={c.id || c._id}
                  className={`glass-card p-6 border-l-4 relative ${c.completed ? "border-l-teal-500 bg-teal-500/5" : "border-l-brand-500"
                    }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${c.completed ? "bg-teal-500/20 text-teal-400" : "bg-brand-500/20 text-brand-400"
                      }`}>
                      {c.completed ? "✓" : "📚"}
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${c.completed ? "bg-teal-500/10 text-teal-400" : "bg-brand-500/10 text-brand-400"
                      }`}>
                      {c.completed ? "Completed" : "In Progress"}
                    </span>
                  </div>

                  <h3 className="text-lg font-heading font-bold text-white mb-2 line-clamp-1">{c.title}</h3>
                  <p className="text-sm text-surface-400 mb-4 line-clamp-2">{c.description}</p>

                  <Link
                    to="/learning-path"
                    className={`text-sm font-bold flex items-center gap-2 ${c.completed ? "text-teal-400 hover:text-teal-300" : "text-brand-400 hover:text-brand-300"
                      }`}
                  >
                    {c.completed ? "Review Module" : "Continue Learning"}
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>

                  <button
                    onClick={(e) => handleListen(e, c)}
                    className={`absolute bottom-4 right-14 p-2 rounded-lg transition-colors ${playingModuleId === c._id
                      ? "text-brand-400 bg-brand-500/20 animate-pulse"
                      : "text-surface-400 hover:text-brand-400 hover:bg-surface-800/50"
                      }`}
                    title="Listen to Podcast"
                    disabled={loadingAudioId === c._id}
                  >
                    {loadingAudioId === c._id ? (
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    ) : playingModuleId === c._id ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" style={{ display: 'none' }} />
                        {/* Using a clear Headphones icon path */}
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 18v-6a9 9 0 0118 0v6" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z" />
                      </svg>
                    )}
                  </button>

                  <button
                    onClick={async (e) => {
                      e.preventDefault();
                      if (window.confirm("Are you sure you want to delete this module?")) {
                        const token = localStorage.getItem("authToken");
                        try {
                          await axios.delete(`http://localhost:5000/api/learning-path/module/${c._id}`, {
                            headers: { Authorization: `Bearer ${token}` }
                          });
                          // Optimistically update UI
                          setCourses(prev => prev.filter(m => m._id !== c._id));

                          // Recalculate progress logic if needed, but simple removal is fine for now
                        } catch (error) {
                          console.error("Failed to delete module:", error);
                          alert("Failed to delete module");
                        }
                      }
                    }}
                    className="absolute bottom-4 right-4 text-surface-400 hover:text-red-400 p-2 rounded-lg hover:bg-surface-800/50 transition-colors"
                    title="Delete Module"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 bg-surface-800/30 rounded-2xl border border-white/5">
                <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center text-3xl mx-auto mb-4 text-surface-400">
                  📚
                </div>
                <h3 className="text-xl font-heading font-bold text-white mb-2">No Learning Path Yet</h3>
                <p className="text-surface-400 mb-6">Start your journey with our AI-recommended courses!</p>
                <Link to="/learning-path" className="btn-primary">
                  Explore Courses
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Milestones & Leaderboard */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Milestones */}
          <section className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Milestones</h2>
                <p className="text-sm text-surface-400">Track your achievements</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400">
                🎯
              </div>
            </div>

            <div className="space-y-3">
              {milestones.map((m, index) => (
                <div
                  key={m.id}
                  className={`flex items-center justify-between p-4 rounded-xl border ${m.done
                    ? "bg-teal-500/5 border-teal-500/20"
                    : "bg-surface-800/50 border-white/5"
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${m.done ? "bg-teal-500 text-white shadow-lg shadow-teal-500/20" : "bg-surface-700 text-surface-400"
                      }`}>
                      {m.done ? "✓" : index + 1}
                    </div>
                    <span className={`text-sm font-medium ${m.done ? "text-white" : "text-surface-300"}`}>
                      {m.label}
                    </span>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-lg ${m.done ? "bg-teal-500/10 text-teal-400" : "bg-surface-700 text-surface-400"
                    }`}>
                    {m.done ? "Completed" : "In Progress"}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Leaderboard */}
          <section className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-heading font-bold text-white">Leaderboard</h2>
                <p className="text-sm text-surface-400">Top performers this month</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
                🏅
              </div>
            </div>

            <div className="space-y-3">
              {leaderboard.length > 0 ? leaderboard.map((user, index) => (
                <div
                  key={user._id}
                  className={`flex items-center justify-between p-4 rounded-xl border ${index < 3 ? "bg-surface-800/80 border-brand-500/20" : "bg-surface-800/30 border-white/5"
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${index === 0 ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20" :
                      index === 1 ? "bg-slate-400 text-white" :
                        index === 2 ? "bg-orange-700 text-white" : "bg-surface-700 text-surface-400"
                      }`}>
                      {index + 1}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">{user.email.split('@')[0]}</div>
                      <div className="text-xs text-surface-400">Level {Math.floor(user.xpPoints / 100) + 1}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-brand-300">{user.xpPoints}</div>
                    <div className="text-xs text-surface-500">XP</div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-xl bg-surface-800 flex items-center justify-center text-2xl mx-auto mb-4 text-surface-400">
                    👥
                  </div>
                  <p className="text-surface-400">No leaderboard data yet</p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <Chatbot />
    </div>
  );
}

export default Dashboard;