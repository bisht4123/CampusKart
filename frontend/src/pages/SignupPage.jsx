import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser, verifyOtp } from "../services/authService";
import campusHero from "../assets/campus-hero.png";

const SignupPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    studentId: "",
    course: "",
    profilePicture: null
  });
  const [otp, setOtp] = useState("");
  const [showOtp, setShowOtp] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [devOtp, setDevOtp] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setDevOtp("");
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      const { data } = await signupUser(fd);
      setMessage(data.message);
      if (data.devOtp) setDevOtp(data.devOtp);
      setShowOtp(true);
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed");
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await verifyOtp({ email: form.email, otp });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-60px)]">
      <img src={campusHero} alt="Campus" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-black/55" />
      <div className="relative z-10 flex min-h-[calc(100vh-60px)] items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-sm border border-white/20 bg-black/45 p-6 text-white shadow-2xl backdrop-blur-[2px]">
          <h1 className="text-3xl font-extrabold mb-1">Signup</h1>
          <p className="text-sm text-slate-200 mb-5">Create your student account</p>
          <form className="space-y-3" onSubmit={handleSignup}>
            <input className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm placeholder:text-slate-300" placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm placeholder:text-slate-300" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm placeholder:text-slate-300" placeholder="Password" type="password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <input className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm placeholder:text-slate-300" placeholder="Student ID" onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
            <select 
              className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm text-white [&>option]:bg-slate-800" 
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              value={form.course}
            >
              <option value="" disabled>Select Course</option>
              <option value="BTECH">BTECH</option>
              <option value="BCA">BCA</option>
              <option value="MCA">MCA</option>
              <option value="BBA">BBA</option>
              <option value="MBA">MBA</option>
              <option value="BCOM">BCOM</option>
              <option value="B-PHARMA">B-PHARMA</option>
              <option value="NURSING">NURSING</option>
              <option value="MTECH">MTECH</option>
            </select>
            <input className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm file:mr-3 file:border-0 file:bg-blue-600 file:text-white file:px-3 file:py-1 file:rounded-sm file:cursor-pointer" type="file" onChange={(e) => setForm({ ...form, profilePicture: e.target.files[0] })} />
            <button className="w-full bg-blue-600 text-white p-2.5 rounded-sm font-semibold hover:bg-blue-700 transition-colors">Create Account</button>
          </form>
          {message && <p className="text-green-300 text-sm mt-3">{message}</p>}
          {devOtp && (
            <div className="mt-3 rounded border border-amber-300 bg-amber-100/90 p-3 text-sm text-amber-900">
              <p className="font-semibold">Local testing OTP</p>
              <p>
                Use this OTP to verify your account: <span className="font-mono font-bold">{devOtp}</span>
              </p>
            </div>
          )}
          {error && <p className="text-red-300 text-sm mt-3">{error}</p>}
          {showOtp && (
            <form className="space-y-3 mt-5" onSubmit={handleVerify}>
              <input className="w-full border border-white/30 bg-white/10 p-2.5 rounded-sm placeholder:text-slate-300" placeholder="Enter OTP" onChange={(e) => setOtp(e.target.value)} />
              <button className="w-full bg-slate-100 text-slate-900 p-2.5 rounded-sm font-semibold">Verify OTP</button>
            </form>
          )}
          <p className="text-sm mt-4 text-slate-200">Already verified? <Link className="text-blue-200 underline" to="/login">Login</Link></p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
