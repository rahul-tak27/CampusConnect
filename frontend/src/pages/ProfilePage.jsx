import { useState } from "react";
import { Edit3, ArrowLeft, ExternalLink, Briefcase, GraduationCap, Mail, Phone, Code2, Camera } from "lucide-react";
import API from "../api";

// Brand Icons (Google Drive, GitHub, LinkedIn)
const GoogleDriveIcon = () => (
  <svg viewBox="0 0 87.3 78" className="w-5 h-5 shrink-0">
    <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8H0c0 1.55.4 3.1 1.2 4.5l5.4 9.35z" fill="#0066da" />
    <path d="M43.65 25L29.9 1.2c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44A9.06 9.06 0 000 53h27.5l16.15-28z" fill="#00ac47" />
    <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5H59.8l5.85 11.5 7.9 12.3z" fill="#ea4335" />
    <path d="M43.65 25L57.4 1.2C56.05.4 54.5 0 52.9 0H34.4c-1.6 0-3.15.45-4.5 1.2L43.65 25z" fill="#00832d" />
    <path d="M59.8 53H27.5L13.75 76.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2L59.8 53z" fill="#2684fc" />
    <path d="M73.4 26.5l-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25l16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5l-12.65-22z" fill="#ffba00" />
  </svg>
);

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0 text-white">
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

export default function ProfilePage({ user, onProfileUpdated }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user.name || "",
    phone: user.phone || "",
    profilePic: user.profilePic || "",
    branch: user.branch || "",
    batch: user.batch || "",
    company: user.company || "",
    designation: user.designation || "",
    skills: (user.skills || []).join(", "),
    bio: user.bio || "",
    resumeLink: user.resumeLink || "",
    githubLink: user.githubLink || "",
    linkedinLink: user.linkedinLink || ""
  });
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, profilePic: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const openFullImageInNewTab = (imgSrc) => {
    if (!imgSrc) return;
    const newTab = window.open();
    if (newTab) {
      newTab.document.write(`
        <html>
          <head><title>${user.name} - Profile Photo</title></head>
          <body style="margin:0;background:#020617;display:flex;align-items:center;justify-content:center;height:100vh;">
            <img src="${imgSrc}" style="max-width:95vw;max-height:95vh;object-fit:contain;border-radius:12px;" />
          </body>
        </html>
      `);
      newTab.document.close();
    }
  };

  const formatUrl = (url) => {
    if (!url) return "";
    return url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg("");
    setSaving(true);
    try {
      const payload = {
        ...formData,
        skills: formData.skills.split(",").map((s) => s.trim()).filter(Boolean)
      };
      const { data } = await API.put("/profile/update", payload);
      onProfileUpdated(data.user);
      setIsEditing(false);
      setMsg("Profile updated successfully!");
      setTimeout(() => setMsg(""), 3000);
    } catch (err) {
      setMsg("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // VIEW 2: EDIT PROFILE PAGE
  // ==========================================
  if (isEditing) {
    return (
      <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold text-white">Edit Profile</h2>
            <p className="text-xs text-slate-400 mt-0.5">Update your photo, contact info, skills, and portfolio links</p>
          </div>
          <button
            onClick={() => setIsEditing(false)}
            className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3.5 py-2 rounded-lg transition cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Profile
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Profile Picture Upload Box */}
          <div className="flex items-center gap-4 bg-slate-800/40 border border-slate-800 p-4 rounded-xl">
            {formData.profilePic ? (
              <img
                src={formData.profilePic}
                alt="Preview"
                onClick={() => openFullImageInNewTab(formData.profilePic)}
                title="Click to view full image"
                className="w-16 h-16 rounded-2xl object-cover border border-indigo-500/40 cursor-pointer hover:opacity-90 transition"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl font-bold text-indigo-400">
                {formData.name?.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <label className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3.5 py-2 rounded-lg border border-slate-700 transition cursor-pointer">
                <Camera size={15} className="text-indigo-400" />
                Upload Profile Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-slate-400 mt-1.5">JPG, PNG or WebP (Max 2MB)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Mobile Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Branch</label>
              <input
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Batch Year</label>
              <input
                type="text"
                name="batch"
                value={formData.batch}
                onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            {user.role === "alumni" && (
              <>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Current Company</label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Designation</label>
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Skills (comma separated)</label>
            <input
              type="text"
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="React.js, Node.js, MongoDB, Java"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Bio / About</label>
            <textarea
              name="bio"
              rows="3"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Write a short intro about yourself..."
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Resume Link (Google Drive)</label>
              <input
                type="url"
                name="resumeLink"
                value={formData.resumeLink}
                onChange={handleChange}
                placeholder="https://drive.google.com/..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">GitHub Link</label>
              <input
                type="url"
                name="githubLink"
                value={formData.githubLink}
                onChange={handleChange}
                placeholder="https://github.com/..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">LinkedIn Link</label>
              <input
                type="url"
                name="linkedinLink"
                value={formData.linkedinLink}
                onChange={handleChange}
                placeholder="https://linkedin.com/in/..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition cursor-pointer"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ==========================================
  // VIEW 1: READ-ONLY MY PROFILE PAGE
  // ==========================================
  const profileLinks = [
    { label: "Resume (Google Drive)", url: user.resumeLink, icon: <GoogleDriveIcon /> },
    { label: "GitHub Profile", url: user.githubLink, icon: <GitHubIcon /> },
    { label: "LinkedIn Profile", url: user.linkedinLink, icon: <LinkedInIcon /> }
  ];

  return (
    <div className="max-w-3xl space-y-6">
      {msg && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 text-sm p-3.5 rounded-xl">
          {msg}
        </div>
      )}

      {/* Top Profile Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-4">
            {user.profilePic ? (
              <img
                src={user.profilePic}
                alt={user.name}
                onClick={() => openFullImageInNewTab(user.profilePic)}
                title="Click to open full photo in new tab"
                className="w-16 h-16 rounded-2xl object-cover border border-indigo-500/40 cursor-pointer hover:ring-2 hover:ring-indigo-400 transition"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl font-bold text-indigo-400">
                {user.name?.charAt(0).toUpperCase()}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl font-bold text-white">{user.name}</h2>
                <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                  {user.role}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400 mt-1.5">
                <span className="flex items-center gap-1.5">
                  <Mail size={14} className="text-slate-500" />
                  {user.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone size={14} className="text-emerald-400" />
                  {user.phone || "No mobile number added"}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            <Edit3 size={16} />
            Edit Profile
          </button>
        </div>

        {/* Academic / Work Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-slate-800">
          <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <GraduationCap size={14} className="text-indigo-400" />
              Branch & Batch
            </p>
            <p className="text-sm font-medium text-white mt-1">
              {user.branch || "Not specified"} {user.batch ? `• Batch of ${user.batch}` : ""}
            </p>
          </div>

          {user.role === "alumni" && (
            <div className="bg-slate-800/40 border border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Briefcase size={14} className="text-indigo-400" />
                Current Role
              </p>
              <p className="text-sm font-medium text-white mt-1">
                {user.designation || "Professional"} {user.company ? `at ${user.company}` : ""}
              </p>
            </div>
          )}
        </div>

        {/* Bio Section */}
        <div className="py-6 border-b border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">About</h3>
          <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {user.bio || "No bio added yet. Click 'Edit Profile' to write a short introduction."}
          </p>
        </div>

        {/* Skills Section */}
        <div className="py-6 border-b border-slate-800">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
            <Code2 size={14} className="text-indigo-400" />
            Technical Skills
          </h3>
          {user.skills && user.skills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 text-xs font-medium bg-slate-800 text-indigo-300 border border-slate-700 rounded-lg"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No skills added yet.</p>
          )}
        </div>

        {/* Links Section with Brand Icons & "Click Here" Buttons */}
        <div className="pt-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
            Portfolio & Documents
          </h3>
          <div className="space-y-3">
            {profileLinks.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between bg-slate-800/50 border border-slate-800 rounded-xl px-4 py-3"
              >
                <div className="flex items-center gap-3.5 min-w-0 pr-4">
                  <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-200">{item.label}</p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {item.url ? item.url : "Not added yet"}
                    </p>
                  </div>
                </div>

                {item.url ? (
                  <a
                    href={formatUrl(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-medium px-3.5 py-2 rounded-lg transition"
                  >
                    Click Here
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  <span className="shrink-0 text-xs text-slate-500 px-3 py-1.5 bg-slate-800 rounded-lg">
                    No Link
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}