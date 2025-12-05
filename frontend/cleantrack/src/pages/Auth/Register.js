import React, { useState } from "react";
import axiosInstance from "../../api/axiosInstance";
import "./Login.css";

function Register({ onRegisterSuccess }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const res = await axiosInstance.post("/auth/register", form);
      const { token, user } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("loggedInUser", user.email);
      localStorage.setItem("loggedInUserRole", user.role);

      onRegisterSuccess(user);
    } catch (error) {
      console.error("Register error:", error);
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="modal-overlay">
      <div className="login-card">
        <h2>Create Account</h2>
        <input
          type="text"
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />
        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm Password"
          value={form.confirmPassword}
          onChange={handleChange}
        />
        <button className="primary-btn" onClick={handleSubmit}>
          Register
        </button>
      </div>
    </div>
  );
}

export default Register;
