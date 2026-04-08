import { useEffect, useState } from "react";
import axios from "axios";
import { useToast } from "../components/ToastProvider.jsx";

function Forum() {
  const { push } = useToast();
  const [threads, setThreads] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [activeThread, setActiveThread] = useState(null);

  const [posts, setPosts] = useState([]);

  const tokenHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` } });

  async function loadThreads() {
    const res = await axios.get("http://localhost:5000/api/forum/threads", tokenHeader());
    setThreads(res.data);
  }

  async function loadPosts(threadId) {
    if (!threadId) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/forum/posts/${threadId}`, tokenHeader());
      setPosts(res.data);
    } catch (e) {
      console.error("Failed to load posts", e);
    }
  }

  useEffect(() => {
    loadThreads();
  }, []);

  useEffect(() => {
    if (activeThread) {
      loadPosts(activeThread._id);
      // Optional: Set up an interval or socket here for real-time updates
    } else {
      setPosts([]);
    }
  }, [activeThread]);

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
      loadPosts(activeThread._id); // Reload posts to show the new one
    } catch {
      push({ type: "error", message: "Failed to post" });
    }
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-6">
      <div className="container-pro mx-auto grid lg:grid-cols-2 gap-8">
        {/* Thread List */}
        <div className="glass-card p-8 h-[calc(100vh-140px)] flex flex-col">
          <h1 className="text-3xl font-heading font-bold text-white mb-4">Community Forum</h1>
          <div className="flex gap-3 mb-6">
            <input
              className="input-field"
              placeholder="New thread title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button className="btn-primary whitespace-nowrap" onClick={createThread}>Create</button>
          </div>
          <div className="space-y-3 overflow-y-auto flex-1 pr-2">
            {threads.map((t) => (
              <div key={t._id} className={`glass-card p-4 cursor-pointer hover:bg-surface-800/50 transition-colors ${activeThread?._id === t._id ? "border-brand-500/50 bg-brand-500/10" : "border-transparent"}`} onClick={() => setActiveThread(t)}>
                <div className="text-lg font-bold text-white">{t.title}</div>
                <div className="text-xs text-surface-400 mt-1">{new Date(t.createdAt).toLocaleString()} • {t.tags?.join(", ")}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Conversation View */}
        <div className="glass-card p-8 h-[calc(100vh-140px)] flex flex-col">
          {activeThread ? (
            <>
              <div className="mb-6 border-b border-surface-700 pb-4">
                <h2 className="text-xl font-heading font-bold text-white">{activeThread.title}</h2>
                <span className="text-xs text-brand-400">Discussion</span>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                {posts.length === 0 ? (
                  <div className="text-center text-surface-500 py-10">No replies yet. Be the first to post!</div>
                ) : (
                  posts.map((post) => (
                    <div key={post._id} className="bg-surface-800/50 rounded-xl p-4 border border-surface-700">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-bold text-brand-300">{post.authorId?.email?.split('@')[0] || "Unknown User"}</span>
                        <span className="text-xs text-surface-500">{new Date(post.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-surface-200 text-sm whitespace-pre-wrap">{post.content}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-auto pt-4 border-t border-surface-700">
                <textarea
                  className="input-field min-h-[100px] mb-3"
                  placeholder="Type your reply here..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
                <button className="btn-secondary w-full" onClick={postReply}>Post Reply</button>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-surface-400">
              <div className="text-4xl mb-4">💬</div>
              <p>Select a thread to view the discussion</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Forum;


