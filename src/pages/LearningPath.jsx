import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../components/AuthContext.jsx";
import Quiz from "../components/Quiz.jsx";
import axios from "axios";

function LearningPath() {
  const { user } = useAuth();
  const [modules, setModules] = useState([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      axios
        .get("http://localhost:5000/api/learning-path", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          if (response.data && response.data.modules) {
            setModules(response.data.modules);
          }
        })
        .catch((error) => {
          console.error("Error fetching learning path:", error);
        });
    }
  }, []);

  const total = modules.length;
  const completedCount = useMemo(
    () => modules.filter((m) => m.completed).length,
    [modules]
  );
  const progress = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  function toggleCompleted(id) {
    const token = localStorage.getItem("authToken");
    const module = modules.find((m) => (m._id || m.id) === id);

    if (!module) {
      console.error("Module not found with id:", id);
      return;
    }

    const newCompletedStatus = !module.completed;
    console.log(
      "Frontend: Toggling module:",
      id,
      "from",
      module.completed,
      "to",
      newCompletedStatus
    );

    // Optimistically update the UI
    const updatedModules = modules.map((m) =>
      m.id === id || m._id === id ? { ...m, completed: newCompletedStatus } : m
    );
    setModules(updatedModules);

    if (token) {
      // Update the specific module completion status
      console.log("Frontend: Making API call to update module:", id);
      axios
        .patch(
          `http://localhost:5000/api/learning-path/module/${id}`,
          { completed: newCompletedStatus },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        )
        .then((response) => {
          console.log("Frontend: Received server response:", response.data);

          // Update with the response from server - but only update the specific module
          if (response.data && response.data.modules) {
            console.log(
              "Frontend: Server returned",
              response.data.modules.length,
              "modules"
            );

            // Find the updated module from server response
            const serverUpdatedModule = response.data.modules.find(
              (m) => (m._id || m.id) === id
            );
            if (serverUpdatedModule) {
              console.log(
                "Frontend: Server updated module:",
                serverUpdatedModule
              );

              // Update only the specific module that was changed
              const syncedModules = modules.map((m) =>
                m.id === id || m._id === id
                  ? { ...m, completed: serverUpdatedModule.completed }
                  : m
              );
              setModules(syncedModules);

              // Calculate progress from the synced modules
              const completedCount = syncedModules.filter(
                (m) => m.completed
              ).length;
              const overallProgress = Math.round(
                (completedCount / syncedModules.length) * 100
              );
              console.log("Frontend: Calculated progress:", overallProgress);

              // Update progress
              const progressPromise = axios.post(
                "http://localhost:5000/api/progress",
                {
                  overallProgress,
                  quizScores: [], // Add quiz scores if applicable
                },
                {
                  headers: { Authorization: `Bearer ${token}` },
                }
              );

              // Award XP points and update streak if module was just completed (not uncompleted)
              if (newCompletedStatus) {
                const xpPromise = axios.post(
                  "http://localhost:5000/api/xp",
                  {
                    xpPoints: 50, // Award 50 XP for completing a module
                  },
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  }
                );

                const streakPromise = axios.post(
                  "http://localhost:5000/api/streak",
                  {}, // New streak API handles date logic automatically
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  }
                );

                return Promise.all([progressPromise, xpPromise, streakPromise]);
              }

              return progressPromise;
            } else {
              console.error(
                "Frontend: Could not find updated module in server response"
              );
            }
          }
        })
        .catch((error) => {
          console.error("Error updating module:", error);
          // Revert the optimistic update on error
          setModules(modules);
        });
    }
  }

  const handleTakeQuiz = (module) => {
    setSelectedModule(module);
    setShowQuiz(true);
  };

  const handleQuizClose = () => {
    setShowQuiz(false);
    setSelectedModule(null);
  };

  const handleQuizComplete = (results) => {
    // Quiz completed successfully, could update UI or show message
    console.log("Quiz completed:", results);
  };

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="card-gradient rounded-3xl p-8 fade-in">
          <div className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
              Your Personalized Learning Path
            </h1>
            <p className="text-lg text-gray-600">
              Based on your goals and skills, here's your recommended roadmap to
              success.
            </p>
          </div>
        </div>

        {/* Progress Overview */}
        <section className="bg-white border rounded-lg shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-medium">Progress Overview</h2>
            <span className="text-sm text-gray-600">{progress}%</span>
          </div>
          <div className="h-3 w-full rounded-full bg-gray-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-gray-600 mt-2">
            You’ve completed {completedCount} of {total} modules.
          </p>
        </section>

        {/* Modules */}
        <section className="bg-white border rounded-lg shadow-sm p-5">
          <h2 className="text-lg font-medium mb-4">Modules</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {modules.length > 0 ? (
              modules.map((m) => (
                <div
                  key={m.id || m._id}
                  className={`rounded-lg border shadow-sm p-4 ${
                    m.completed ? "bg-green-50 border-green-200" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        {m.title}
                        <span
                          className={`text-xs rounded-full px-2 py-0.5 border ${
                            m.completed
                              ? "text-green-700 bg-green-50 border-green-200"
                              : "text-amber-700 bg-amber-50 border-amber-200"
                          }`}
                        >
                          {m.completed ? "Completed ✅" : "Pending ⏳"}
                        </span>
                      </h3>
                      <p className="mt-1 text-sm text-gray-600">
                        {m.description}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                      <input
                        type="checkbox"
                        checked={m.completed}
                        onChange={() => toggleCompleted(m.id || m._id)}
                        className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      Mark completed
                    </label>
                    <button
                      type="button"
                      onClick={() => handleTakeQuiz(m)}
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Take Quiz
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500 py-8">
                <div className="mb-3">No learning path modules available yet.</div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const token = localStorage.getItem("authToken");
                      await axios.post(
                        "http://localhost:5000/api/learning-path/generate",
                        {},
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      const refreshed = await axios.get(
                        "http://localhost:5000/api/learning-path",
                        { headers: { Authorization: `Bearer ${token}` } }
                      );
                      if (refreshed.data && refreshed.data.modules) {
                        setModules(refreshed.data.modules);
                      }
                    } catch (e) {
                      console.error("Generate path failed", e);
                    }
                  }}
                  className="btn-primary"
                >
                  Generate Your Path
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Quiz Modal */}
        {showQuiz && selectedModule && (
          <Quiz
            moduleId={selectedModule._id || selectedModule.id}
            moduleName={selectedModule.title}
            onClose={handleQuizClose}
            onComplete={handleQuizComplete}
          />
        )}
      </div>
    </div>
  );
}

export default LearningPath;
