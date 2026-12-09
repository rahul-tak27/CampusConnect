import { ArrowLeft, GraduationCap, Mail, ExternalLink, Code2, Sparkles } from "lucide-react";

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
    />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0 text-[#0A66C2]">
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

// Dummy Developer Details (Baad mein yahan apni real details & image URL replace kar sakte hain)
const DEV_PROFILE = {
  name: "Rahul Tak",
  role: "Full-Stack Developer",
  image: "/me.jpeg",
  branch: "Information Technology (IT)",
  college: "MBM University, Jodhpur",
  batch: "2023 – 2027",
  bio: "Designed and developed CampusConnect end-to-end to bridge the gap between MBM University students and alumni through networking, referrals, and real-time mentorship.",
  linkedin: "https://www.linkedin.com/in/er-rahul-tak/",
  github: "https://github.com/rahul-tak27",
  email: "rahultak2027@gmail.com"
};

export default function DevTeamPage({ onBack }) {
  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden">
      {/* Subtle Ambient Background Glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[650px] h-[320px] bg-indigo-600/15 blur-[130px] rounded-full" />

      {/* Top Header */}
      <header className="relative z-20 w-full border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Left Side: Logo + Bold CampusConnect */}
          <div
            onClick={onBack}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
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

          {/* Right Side: Back to Login / Home Button */}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-200 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 px-4 py-2 rounded-xl transition cursor-pointer"
          >
            <ArrowLeft size={16} className="text-indigo-400" />
            Back to Home
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="text-center max-w-xl mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-3">
             
            Development Team
          </span>
          
        </div>

        {/* Solo Developer Showcase Card */}
        <div className="w-full max-w-lg bg-slate-900/90 backdrop-blur-md border border-slate-800 hover:border-indigo-500/40 rounded-3xl p-8 shadow-2xl transition">
          {/* Top Avatar + Name + Role */}
          <div className="flex flex-col items-center text-center border-b border-slate-800 pb-6">
            <div className="relative mb-4">
              <div className="w-28 h-28 rounded-2xl p-1 bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-lg">
                <img
                  src={DEV_PROFILE.image}
                  alt={DEV_PROFILE.name}
                  className="w-full h-full object-cover rounded-xl bg-slate-800"
                />
              </div>
              <span className="absolute -bottom-2 -right-2 bg-slate-900 border border-indigo-500/40 text-indigo-400 p-1.5 rounded-lg shadow">
                <Code2 size={16} />
              </span>
            </div>

            <h2 className="text-2xl font-bold text-white">{DEV_PROFILE.name}</h2>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mt-1">
              {DEV_PROFILE.role}
            </p>
            <p className="text-sm text-slate-300 mt-3 leading-relaxed">
              {DEV_PROFILE.bio}
            </p>
          </div>

          {/* Academic Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-5 border-b border-slate-800 text-center">
            <div className="bg-slate-800/50 border border-slate-800 rounded-xl p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Branch</p>
              <p className="text-xs font-semibold text-white mt-1">{DEV_PROFILE.branch}</p>
            </div>
            <div className="bg-slate-800/50 border border-slate-800 rounded-xl p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">College</p>
              <p className="text-xs font-semibold text-white mt-1">{DEV_PROFILE.college}</p>
            </div>
            <div className="bg-slate-800/50 border border-slate-800 rounded-xl p-3">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">Batch</p>
              <p className="text-xs font-semibold text-white mt-1">{DEV_PROFILE.batch}</p>
            </div>
          </div>

          {/* Links & Direct Email Contact */}
          <div className="pt-6 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <a
                href={DEV_PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700/90 border border-slate-700 hover:border-indigo-500/40 text-slate-200 hover:text-white text-sm font-medium py-2.5 px-4 rounded-xl transition"
              >
                <LinkedInIcon />
                LinkedIn
                <ExternalLink size={13} className="text-slate-400" />
              </a>

              <a
                href={DEV_PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700/90 border border-slate-700 hover:border-indigo-500/40 text-slate-200 hover:text-white text-sm font-medium py-2.5 px-4 rounded-xl transition"
              >
                <GitHubIcon />
                GitHub
                <ExternalLink size={13} className="text-slate-400" />
              </a>
            </div>

            <a
              href={`mailto:${DEV_PROFILE.email}`}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-sm font-medium py-2.5 px-4 rounded-xl transition"
            >
              <Mail size={16} />
              {DEV_PROFILE.email}
            </a>
          </div>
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