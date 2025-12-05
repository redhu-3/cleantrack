import React, { useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Login.css";

function Login({ onClose, onLoginSuccess }) {
  const [role, setRole] = useState("user");
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      let res;

      if (isSignup) {
        if (form.password !== form.confirmPassword) {
          alert("Passwords do not match!");
          return;
        }

        res = await axiosInstance.post("/auth/register", {
          name: form.name,
          email: form.email,
          password: form.password,
          role, // ✅ role sent for signup
        });
      } else {
        // ✅ Call correct endpoint based on role
        const endpoint =
          role === "admin" ? "/auth/login/admin" : "/auth/login/user";

        res = await axiosInstance.post(endpoint, {
          email: form.email,
          password: form.password,
        });
      }

      const { token, user } = res.data;

      if (!token || !user) {
        alert("Unexpected server response. Please try again.");
        return;
      }

      // Save to localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("userRole", user.role);
      localStorage.setItem("userEmail", user.email);

      onLoginSuccess({ token, user });
      onClose();
    } catch (error) {
      console.error("Auth error:", error);
      const errMsg = error.response?.data?.message || "Something went wrong.";

      if (errMsg.includes("role")) {
        alert(
          "⚠️ Wrong login type! Try logging in as " + errMsg.split("as ")[1]
        );
      } else {
        alert(errMsg);
      }
    }
  };

  return (
    <div className="modal-overlay">
      <div className="login-card">
        <button className="close-btn" onClick={onClose}>
          ×
        </button>
        <h2 className="modal-title">
          {isSignup ? "Create Account" : "Welcome Back"}
        </h2>

        {/* Role Tabs */}
        <div className="role-tabs">
          <button
            className={role === "user" ? "active" : ""}
            onClick={() => setRole("user")}
          >
            👤 User
          </button>
          <button
            className={role === "admin" ? "active" : ""}
            onClick={() => setRole("admin")}
          >
            🛡 Admin
          </button>
        </div>

        {isSignup ? (
          <>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={form.name}
              onChange={handleChange}
            />
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
            />
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create a password"
              value={form.password}
              onChange={handleChange}
            />
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={form.confirmPassword}
              onChange={handleChange}
            />
            <button className="primarys-btn" onClick={handleSubmit}>
              Create Account
            </button>
            <p className="switch-links">
              Already have an account?{" "}
              <span onClick={() => setIsSignup(false)}>Sign in here</span>
            </p>
          </>
        ) : (
          <>
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
            />
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
            />
            <button className="primarys-btn" onClick={handleSubmit}>
              Login {role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
            <p className="switch-links">
              Don't have an account?{" "}
              <span onClick={() => setIsSignup(true)}>Sign up here</span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default Login;
