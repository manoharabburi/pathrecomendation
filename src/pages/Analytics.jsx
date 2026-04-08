import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import axios from "axios";
import ProgressChart from "../components/analytics/ProgressChart.jsx";
import QuizPerformanceChart from "../components/analytics/QuizPerformanceChart.jsx";
import XPCard from "../components/analytics/XPCard.jsx";
import Achievements from "../components/analytics/Achievements.jsx";

function Analytics() {
  const [analyticsData, setAnalyticsData] = useState({
    overallProgress: 0,
    quizScores: [],
    xpPoints: 0,
    streakDays: 0,
    achievements: [],
  });

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) return;
    axios
      .get("http://localhost:5000/api/progress", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        setAnalyticsData({
          overallProgress: response.data.overallProgress,
          quizScores: response.data.quizScores,
          xpPoints: response.data.xpPoints,
          streakDays: response.data.streakDays,
          achievements: response.data.achievements || [],
        });
      })
      .catch((error) => {
        console.error("Error fetching analytics data:", error);
      });
  }, []);

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between pro-card-elevated p-5"
      >
        <div>
          <h1 className="text-xl font-semibold">Your Learning Analytics 📊</h1>
          <p className="text-sm text-gray-600">
            Track your growth, performance, and achievements.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="text-sm text-indigo-600 hover:text-indigo-700"
        >
          Back to Dashboard
        </Link>
      </motion.section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="md:col-span-1"
        >
          <ProgressChart value={analyticsData.overallProgress} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <XPCard
            xp={analyticsData.xpPoints}
            streak={analyticsData.streakDays}
          />
          <Achievements items={analyticsData.achievements} />
        </motion.div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.15 }}
      >
        <QuizPerformanceChart data={analyticsData.quizScores} />
      </motion.section>
    </div>
  );
}

export default Analytics;
