import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import campusHero from "../assets/campus-hero.png";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      const { data } = await loginUser(form);
      login(data.token, data.user);
      navigate("/");
    } catch (err) {
      const rawMessage = err.response?.data?.message || "Login failed";
      const message = rawMessage.toLowerCase().includes("verify email via otp first")
        ? "Your account is not verified yet. Please complete OTP verification on Signup page."
        : rawMessage;
      setError(message);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-60px)]">
      <img src={campusHero} alt="Campus" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-black/55" />
      <div className="relative z-10 flex min-h-[calc(100vh-60px)] items-center justify-center p-4">
        <div className="w-full max-w-md rounded-sm border border-white/20 bg-black/45 p-6 text-white shadow-2xl backdrop-blur-[2px]">
          <h1 className="text-3xl font-extrabold mb-1">Login</h1>
          <p className="text-sm text-slate-200 mb-5">Access your CampusKart account</p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm placeholder:text-slate-300"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm placeholder:text-slate-300"
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {error && <p className="text-red-300 text-sm">{error}</p>}
            <button className="w-full bg-blue-600 text-white p-2.5 rounded-sm font-semibold hover:bg-blue-700 transition-colors">
              Login
            </button>
          </form>
          <p className="text-sm mt-4 text-slate-200">
            No account? <Link className="text-blue-200 underline" to="/signup">Signup</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
