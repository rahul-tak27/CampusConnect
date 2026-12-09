import { useEffect, useState } from "react";
import { Briefcase, MapPin, PlusCircle, Sparkles, MessageSquare, Trash2, Search, Calendar, FolderKanban } from "lucide-react";
import API from "../api";

export default function JobsPage({ user, onOpenChat }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState("all"); // "all" | "my_posts"
  const [showPostModal, setShowPostModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedJobId, setHighlightedJobId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    company: user.company || "",
    location: "Remote",
    type: "Internship",
    description: "",
    requiredSkills: ""
  });
  const [posting, setPosting] = useState(false);

  const fetchJobs = async () => {
    try {
      const { data } = await API.get("/jobs/all");
      setJobs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const formatPostDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Suggestion card par click karne par us job tak smooth scroll aur highlight karega
  const handleScrollToJob = (jobId) => {
    const element = document.getElementById(`job-card-${jobId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedJobId(jobId);
      setTimeout(() => setHighlightedJobId(null), 2200);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      const payload = {
        ...formData,
        requiredSkills: formData.requiredSkills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      };
      await API.post("/jobs/create", payload);
      setShowPostModal(false);
      setFormData({
        title: "",
        company: user.company || "",
        location: "Remote",
        type: "Internship",
        description: "",
        requiredSkills: ""
      });
      fetchJobs();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post job");
    } finally {
      setPosting(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Delete this job post?")) return;
    try {
      await API.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch (err) {
      alert("Failed to delete job");
    }
  };

  // Alumni ki khud ki posts filter karein
  const myPosts = jobs.filter((job) => job.postedBy?._id === user._id);

  // Active sub-tab ke hisaab se list choose karein
  const baseList = user.role === "alumni" && activeSubTab === "my_posts" ? myPosts : jobs;

  const filteredJobs = baseList.filter((job) => {
    const q = searchQuery.toLowerCase();
    return (
      job.title?.toLowerCase().includes(q) ||
      job.company?.toLowerCase().includes(q) ||
      (job.requiredSkills || []).some((s) => s.toLowerCase().includes(q))
    );
  });

  const recommendedJobs =
    user.role === "student" ? filteredJobs.filter((j) => j.matchScore >= 50) : [];

  const getScoreBadgeStyle = (score) => {
    if (score >= 75) return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    if (score >= 40) return "bg-amber-500/15 text-amber-400 border-amber-500/30";
    return "bg-slate-800 text-slate-400 border-slate-700";
  };

  if (loading) {
    return <div className="text-slate-400">Loading opportunities...</div>;
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Alumni Jobs & Internships</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Career opportunities shared directly by MBM University alumni
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search role, company, skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {user.role === "alumni" && (
            <button
              onClick={() => setShowPostModal(true)}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition cursor-pointer"
            >
              <PlusCircle size={17} />
              Post a Job
            </button>
          )}
        </div>
      </div>

      {/* Alumni Sub-Tabs: "All Jobs" vs "My Posts" */}
      {user.role === "alumni" && (
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveSubTab("all")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeSubTab === "all"
                ? "bg-indigo-600 text-white"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
            }`}
          >
            All Openings ({jobs.length})
          </button>

          <button
            onClick={() => setActiveSubTab("my_posts")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeSubTab === "my_posts"
                ? "bg-indigo-600 text-white"
                : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
            }`}
          >
            <FolderKanban size={14} />
            My Posts ({myPosts.length})
          </button>
        </div>
      )}

      {/* Post Job Form Card (For Alumni) */}
      {showPostModal && (
        <div className="bg-slate-900 border border-indigo-500/40 rounded-2xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-white mb-4">Post New Job / Internship</h3>
          <form onSubmit={handleCreateJob} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Job / Internship Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Developer Intern"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amazon, Google, TCS"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Bengaluru / Remote"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Opportunity Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="Internship">Internship</option>
                  <option value="Full-Time">Full-Time</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Required Skills (comma separated) *</label>
              <input
                type="text"
                required
                placeholder="React.js, Node.js, MongoDB"
                value={formData.requiredSkills}
                onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Job Description & Eligibility *</label>
              <textarea
                rows="3"
                required
                placeholder="Describe role responsibilities, stipend/CTC, and how students should reach out..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={posting}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2 rounded-lg transition cursor-pointer"
              >
                {posting ? "Publishing..." : "Publish Opening"}
              </button>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm px-4 py-2 rounded-lg transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Smart Job Suggestions Banner (Click to Smooth Scroll to Job) */}
      {user.role === "student" && recommendedJobs.length > 0 && (
        <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
              <Sparkles size={16} className="text-indigo-400" />
              Smart Job Suggestions (Based on Your Profile Skills)
            </div>
            <span className="text-[11px] text-slate-400">Click any card to jump to post</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendedJobs.map((job) => (
              <button
                key={job._id}
                type="button"
                onClick={() => handleScrollToJob(job._id)}
                className="text-left bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/60 rounded-xl p-3.5 flex items-center justify-between gap-3 transition cursor-pointer group"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white group-hover:text-indigo-400 transition truncate">
                    {job.title}
                  </p>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {job.company} • Posted {formatPostDate(job.createdAt)}
                  </p>
                </div>
                <span className="shrink-0 px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {job.matchScore}% Match
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Jobs Feed (All Openings or My Posts) */}
      {filteredJobs.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          <p className="text-base font-medium text-slate-200">
            {activeSubTab === "my_posts"
              ? "You haven't posted any jobs yet"
              : "No job openings posted yet"}
          </p>
          <p className="text-sm mt-1">
            {user.role === "alumni"
              ? "Click 'Post a Job' above to share an opportunity with students!"
              : "Login with an Alumni account to post jobs and see your Profile Match Score here!"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const alumni = job.postedBy;
            const isOwner = alumni?._id === user._id;
            const isHighlighted = highlightedJobId === job._id;

            return (
              <div
                key={job._id}
                id={`job-card-${job._id}`}
                className={`bg-slate-900 rounded-2xl p-6 shadow-md transition-all duration-500 border ${
                  isHighlighted
                    ? "border-indigo-500 ring-2 ring-indigo-500/40 bg-indigo-950/20"
                    : "border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-bold text-white">{job.title}</h3>
                      <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                        {job.type}
                      </span>
                      {isOwner && (
                        <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          Posted by You
                        </span>
                      )}
                      {user.role === "student" && (
                        <span
                          className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${getScoreBadgeStyle(
                            job.matchScore
                          )}`}
                        >
                          This job matches your profile by {job.matchScore}%
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-1.5">
                      <span className="flex items-center gap-1 text-slate-200 font-medium">
                        <Briefcase size={13} className="text-indigo-400" />
                        {job.company}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={13} className="text-slate-500" />
                        {job.location}
                      </span>
                      {job.createdAt && (
                        <span className="flex items-center gap-1 text-slate-400">
                          <Calendar size={13} className="text-slate-500" />
                          Posted on {formatPostDate(job.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="shrink-0">
                    {isOwner ? (
                      <button
                        onClick={() => handleDeleteJob(job._id)}
                        className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                        Delete Post
                      </button>
                    ) : (
                      alumni && (
                        <button
                          onClick={() => onOpenChat(alumni)}
                          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition cursor-pointer"
                        >
                          <MessageSquare size={14} />
                          Message {alumni.name}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-slate-300 mt-4 leading-relaxed whitespace-pre-line">
                  {job.description}
                </p>

                {/* Required Skills */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {(job.requiredSkills || []).map((skill, idx) => {
                    const userHasSkill = (user.skills || []).some(
                      (s) => s.toLowerCase().trim() === skill.toLowerCase().trim()
                    );
                    return (
                      <span
                        key={idx}
                        className={`px-2.5 py-1 text-xs rounded-lg border ${
                          user.role === "student" && userHasSkill
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                            : "bg-slate-800 text-slate-300 border-slate-700"
                        }`}
                      >
                        {skill}
                      </span>
                    );
                  })}
                </div>

                {/* Posted By Footer */}
                {alumni && (
                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
                        {alumni.name?.charAt(0).toUpperCase()}
                      </div>
                      <span>
                        Posted by <strong className="text-slate-200">{isOwner ? "You" : alumni.name}</strong>
                        {alumni.designation ? ` (${alumni.designation})` : ""}
                      </span>
                    </div>
                    {job.createdAt && (
                      <span className="text-slate-500">
                        {formatPostDate(job.createdAt)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}