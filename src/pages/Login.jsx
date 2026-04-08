import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../components/AuthContext.jsx";
import { useToast } from "../components/ToastProvider.jsx";
import axios from "axios";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  function validate() {
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = "Email is required";
    if (!password.trim()) nextErrors.password = "Password is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  const { login } = useAuth();
  const { push } = useToast();

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    axios
      .post("http://localhost:5000/api/login", { email, password })
      .then((response) => {
        const token = response.data.token;
        localStorage.setItem("authToken", token);

        // Update the auth context with the user info
        const result = login(email, password);
        if (result.ok) {
          push({ type: "success", message: "Login successful" });
          navigate("/dashboard");
        }
      })
      .catch((error) => {
        setErrors({ form: error.response?.data?.error || "Login failed" });
        push({
          type: "error",
          message: error.response?.data?.error || "Login failed",
        });
      });
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md bg-white shadow-sm border rounded-lg p-6">
        <h1 className="text-xl font-semibold mb-1">Login</h1>
        <p className="text-sm text-gray-600 mb-6">Welcome back</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.form && <p className="text-sm text-red-600">{errors.form}</p>}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1">{errors.email}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-md border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password}</p>
            )}
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            Sign in
          </button>
        </form>
        <p className="text-sm text-gray-600 mt-4">
          Don’t have an account?{" "}
          <Link to="/register" className="text-indigo-600 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
