import { useEffect, useState } from "react";
import { UserPlus, X, Search, GraduationCap, Briefcase } from "lucide-react";
import API from "../api";
import UserProfileViewPage from "./UserProfileViewPage";

export default function ExplorePage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchExplore = async () => {
    try {
      const { data } = await API.get("/network/explore");
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExplore();
  }, []);

  const handleAction = async (status, userId, userName) => {
    try {
      await API.post(`/network/request/send/${status}/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setSelectedUser(null);
      setToast(
        status === "interested"
          ? `Connection request sent to ${userName}!`
          : `Ignored ${userName}`
      );
      setTimeout(() => setToast(""), 3000);
    } catch (err) {
      alert(err.response?.data?.message || "Action failed");
    }
  };

  // Agar kisi user ki profile par click kiya hai toh poora profile page dikhao
  if (selectedUser) {
    return (
      <UserProfileViewPage
        targetUser={selectedUser}
        contextType="explore"
        onBack={() => setSelectedUser(null)}
        onConnect={(u) => handleAction("interested", u._id, u.name)}
        onIgnore={(u) => handleAction("ignored", u._id, u.name)}
      />
    );
  }

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      u.name?.toLowerCase().includes(query) ||
      u.branch?.toLowerCase().includes(query) ||
      u.company?.toLowerCase().includes(query) ||
      (u.skills || []).some((s) => s.toLowerCase().includes(query));
    return matchesRole && matchesSearch;
  });

  if (loading) {
    return <div className="text-slate-400">Loading network profiles...</div>;
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Explore Network</h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Click on any profile card to view complete details, resume & links
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, skill, company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1">
            {["all", "student", "alumni"].map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition cursor-pointer ${
                  roleFilter === role
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {toast && (
        <div className="bg-indigo-500/15 border border-indigo-500/40 text-indigo-300 text-sm px-4 py-3 rounded-xl">
          {toast}
        </div>
      )}

      {/* Cards Grid */}
      {filteredUsers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          <p className="text-base font-medium text-slate-200">No new profiles found</p>
          <p className="text-sm mt-1">
            Create another test account in an Incognito window to see and connect with them here!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredUsers.map((person) => (
            <div
              key={person._id}
              onClick={() => setSelectedUser(person)}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-md hover:border-indigo-500/50 transition cursor-pointer group"
            >
              <div>
                <div className="flex items-center gap-3">
                  {person.profilePic ? (
                    <img
                      src={person.profilePic}
                      alt={person.name}
                      className="w-12 h-12 rounded-xl object-cover border border-indigo-500/30"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-lg font-bold text-indigo-400">
                      {person.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-white group-hover:text-indigo-400 transition">
                      {person.name}
                    </h3>
                    <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                      {person.role}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-400">
                  <p className="flex items-center gap-1.5">
                    <GraduationCap size={14} className="text-slate-500 shrink-0" />
                    {person.branch || "Branch N/A"} {person.batch ? `• ${person.batch}` : ""}
                  </p>
                  {person.role === "alumni" && (person.company || person.designation) && (
                    <p className="flex items-center gap-1.5 text-slate-300">
                      <Briefcase size={14} className="text-indigo-400 shrink-0" />
                      {person.designation} {person.company ? `at ${person.company}` : ""}
                    </p>
                  )}
                </div>

                {person.bio && (
                  <p className="mt-3 text-xs text-slate-400 line-clamp-2">{person.bio}</p>
                )}

                {person.skills && person.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {person.skills.slice(0, 4).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 text-[11px] bg-slate-800 text-indigo-300 border border-slate-700 rounded-md"
                      >
                        {skill}
                      </span>
                    ))}
                    {person.skills.length > 4 && (
                      <span className="px-2 py-0.5 text-[11px] text-slate-400">
                        +{person.skills.length - 4} more
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons (stopPropagation taaki button dabane par card click trigger na ho) */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-5 pt-4 border-t border-slate-800 flex items-center gap-2.5"
              >
                <button
                  onClick={() => handleAction("ignored", person._id, person.name)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium py-2.5 rounded-xl transition cursor-pointer"
                >
                  <X size={15} />
                  Ignore
                </button>
                <button
                  onClick={() => handleAction("interested", person._id, person.name)}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium py-2.5 rounded-xl transition cursor-pointer"
                >
                  <UserPlus size={15} />
                  Connect
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}