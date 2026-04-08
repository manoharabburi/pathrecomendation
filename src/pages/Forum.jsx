import { useEffect, useState } from "react";
import axios from "axios";
import { useToast } from "../components/ToastProvider.jsx";

function Forum() {
  const { push } = useToast();
  const [threads, setThreads] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [activeThread, setActiveThread] = useState(null);

  const tokenHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` }});

  async function loadThreads() {
    const res = await axios.get("http://localhost:5000/api/forum/threads", tokenHeader());
    setThreads(res.data);
  }

  useEffect(() => {
    loadThreads();
  }, []);

  async function createThread() {
    try {
      const res = await axios.post("http://localhost:5000/api/forum/threads", { title }, tokenHeader());
      setTitle("");
      setThreads([res.data, ...threads]);
      push({ type: "success", message: "Thread created" });
    } catch {
      push({ type: "error", message: "Failed to create thread" });
    }
  }

  async function postReply() {
    if (!activeThread) return;
    try {
      await axios.post("http://localhost:5000/api/forum/posts", { threadId: activeThread._id, content }, tokenHeader());
      setContent("");
      push({ type: "success", message: "Reply posted" });
    } catch {
      push({ type: "error", message: "Failed to post" });
    }
  }

  return (
    <div className="grid-pro-2 gap-8">
      <div className="pro-card-elevated p-8">
        <h1 className="text-heading-3 mb-4">Community Forum</h1>
        <div className="flex gap-3">
          <input placeholder="Thread title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <button className="btn-primary" onClick={createThread}>Create</button>
        </div>
        <div className="space-y-3 mt-6">
          {threads.map((t) => (
            <div key={t._id} className={`pro-card p-4 ${activeThread?._id === t._id ? "border-blue-200" : ""}`} onClick={() => setActiveThread(t)}>
              <div className="text-heading-4">{t.title}</div>
              <div className="text-caption">{new Date(t.createdAt).toLocaleString()} • {t.tags?.join(", ")}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="pro-card-elevated p-8">
        <h2 className="text-heading-4 mb-3">Reply</h2>
        <textarea rows={6} placeholder="Write something helpful..." value={content} onChange={(e) => setContent(e.target.value)} />
        <div className="mt-3">
          <button className="btn-secondary" disabled={!activeThread} onClick={postReply}>Post Reply</button>
        </div>
      </div>
    </div>
  );
}

export default Forum;


