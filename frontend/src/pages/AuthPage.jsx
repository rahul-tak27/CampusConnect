import { useState } from "react";
import { Eye, EyeOff, GraduationCap, Users } from "lucide-react";
import API from "../api";

export default function AuthPage({ onLoginSuccess, onOpenDevTeam }) {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
    branch: "",
    batch: "",
    company: "",
    designation: "",
    skills: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const endpoint = isSignup ? "/auth/signup" : "/auth/login";
      const payload = {
        ...formData,
        skills: formData.skills
          ? formData.skills
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      };
      const { data } = await API.post(endpoint, payload);
      localStorage.setItem("token", data.token);
      onLoginSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden">
      {/* Subtle Ambient Background Glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[650px] h-[320px] bg-indigo-600/15 blur-[130px] rounded-full" />

      {/* Top Navigation Header */}
      <header className="relative z-20 w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Left Side: Logo + Bold CampusConnect Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
              <GraduationCap size={22} />
            </div>
            <div>
              <span className="text-2xl font-extrabold tracking-tight text-white">
                Campus<span className="text-indigo-400">Connect</span>
              </span>
              <p className="text-[11px] text-slate-400 leading-none mt-0.5">
                MBM University Portal
              </p>
            </div>
          </div>

          {/* Right Side: Development Team Nav Link */}
          <nav>
            <button
              type="button"
              onClick={() => {
                if (onOpenDevTeam) {
                  onOpenDevTeam();
                } else {
                  alert("Development Team page will be linked next!");
                }
              }}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 px-4 py-2 rounded-xl transition cursor-pointer"
            >
              <Users size={16} className="text-indigo-400" />
              Development Team
            </button>
          </nav>
        </div>
      </header>

      {/* Main Centered Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-indigo-400 text-center">
            CampusConnect
          </h1>
          <p className="text-slate-400 text-sm text-center mt-1 mb-6">
            {isSignup
              ? "Create your Student or Alumni account"
              : "Welcome back! Login to continue"}
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/40 text-red-400 text-sm p-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    I am a
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="student">Student</option>
                    <option value="alumni">Alumni (Senior)</option>
                  </select>
                </div>

                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    name="branch"
                    placeholder="Branch (e.g. IT, CSE)"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    name="batch"
                    placeholder="Batch Year (e.g. 2027)"
                    value={formData.batch}
                    onChange={handleChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                {formData.role === "alumni" && (
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      name="company"
                      placeholder="Current Company"
                      value={formData.company}
                      onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      name="designation"
                      placeholder="Role (e.g. SDE-1)"
                      value={formData.designation}
                      onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <input
                  type="text"
                  name="skills"
                  placeholder="Skills (comma separated: React, Node.js, Java)"
                  value={formData.skills}
                  onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
              </>
            )}

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              required
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-3 pr-10 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg transition cursor-pointer"
            >
              {isSignup ? "Create Account" : "Login"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-5">
            {isSignup ? "Already have an account?" : "New to CampusConnect?"}{" "}
            <button
              onClick={() => setIsSignup(!isSignup)}
              className="text-indigo-400 hover:underline font-medium cursor-pointer"
            >
              {isSignup ? "Login" : "Sign Up"}
            </button>
          </p>
        </div>
      </main>

      {/* Watermark SVG Waves Background */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-0 select-none">
        <svg
          viewBox="0 0 1440 320"
          className="w-full h-auto opacity-30"
          preserveAspectRatio="none"
        >
          <path
            fill="#4f46e5"
            fillOpacity="0.22"
            d="M0,192L60,186.7C120,181,240,171,360,181.3C480,192,600,224,720,218.7C840,213,960,171,1080,154.7C1200,139,1320,149,1380,154.7L1440,160L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
          />
          <path
            fill="#6366f1"
            fillOpacity="0.16"
            d="M0,256L80,240C160,224,320,192,480,197.3C640,203,800,245,960,250.7C1120,256,1280,224,1360,208L1440,192L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
          />
          <path
            fill="#818cf8"
            fillOpacity="0.12"
            d="M0,288L120,277.3C240,267,480,245,720,245.3C960,245,1200,267,1320,277.3L1440,288L1440,320L1320,320C1200,320,960,320,720,320C480,320,240,320,120,320L0,320Z"
          />
        </svg>
      </div>
    </div>
  );
}