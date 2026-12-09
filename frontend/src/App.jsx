import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { Users, Briefcase, UserCheck, MessageSquare, User, LogOut } from "lucide-react";
import API from "./api";
import AuthPage from "./pages/AuthPage";
import DevTeamPage from "./pages/DevTeamPage";
import ProfilePage from "./pages/ProfilePage";
import ExplorePage from "./pages/ExplorePage";
import RequestsConnectionsPage from "./pages/RequestsConnectionsPage";
import JobsPage from "./pages/JobsPage";
import ChatPage from "./pages/ChatPage";

// Single shared Socket instance for entire app
export const socket = io("http://localhost:5000");

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDevTeam, setShowDevTeam] = useState(false);
  const [activeTab, setActiveTab] = useState("explore");
  const [selectedChatUser, setSelectedChatUser] = useState(null);
  const [totalUnread, setTotalUnread] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const { data } = await API.get("/chat/unread/total");
      setTotalUnread(data.totalUnread || 0);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUser = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await API.get("/profile/me");
      setUser(data);
      fetchUnreadCount();
    } catch {
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (!user?._id) return;

    socket.emit("register", user._id);

    const handleGlobalIncoming = (msg) => {
      if (msg.receiverId === user._id) {
        fetchUnreadCount();
      }
    };

    socket.on("receive_message", handleGlobalIncoming);
    return () => socket.off("receive_message", handleGlobalIncoming);
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setTotalUnread(0);
    setShowDevTeam(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center">
        Loading CampusConnect...
      </div>
    );
  }

  if (!user) {
    if (showDevTeam) {
      return <DevTeamPage onBack={() => setShowDevTeam(false)} />;
    }
    return (
      <AuthPage
        onLoginSuccess={fetchUser}
        onOpenDevTeam={() => setShowDevTeam(true)}
      />
    );
  }

  const navItems = [
    { id: "explore", label: "Explore Network", icon: Users },
    { id: "requests", label: "Requests & Connections", icon: UserCheck },
    { id: "jobs", label: "Alumni Jobs", icon: Briefcase },
    { id: "chat", label: "Messages", icon: MessageSquare, badge: totalUnread },
    { id: "profile", label: "My Profile", icon: User },
  ];

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-slate-100 flex">
      {/* Fixed Left Sidebar */}
      <aside className="w-64 shrink-0 h-full bg-slate-900 border-r border-slate-800 flex flex-col justify-between p-4">
        <div>
          <div className="px-3 py-2 mb-6">
            <h1 className="text-xl font-bold text-indigo-400">CampusConnect</h1>
            <p className="text-xs text-slate-400 mt-0.5">MBM University Portal</p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                    activeTab === item.id
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} />
                    {item.label}
                  </span>

                  {/* Red Dot + Unread Count Badge */}
                  {item.badge > 0 && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                      <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {item.badge}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile Info */}
        <div className="border-t border-slate-800 pt-4">
          <div className="px-3 mb-3 flex items-center gap-3">
            {user.profilePic ? (
              <img
                src={user.profilePic}
                alt={user.name}
                className="w-9 h-9 rounded-full object-cover border border-indigo-500/40 shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-sm font-bold text-indigo-400 shrink-0">
                {user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user.role}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition cursor-pointer"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Scrollable Right Main Content */}
      <main className="flex-1 h-full overflow-y-auto p-8">
        {activeTab === "explore" && <ExplorePage />}
        {activeTab === "requests" && (
          <RequestsConnectionsPage
            onOpenChat={(targetUser) => {
              setSelectedChatUser(targetUser);
              setActiveTab("chat");
            }}
          />
        )}
        {activeTab === "jobs" && (
          <JobsPage
            user={user}
            onOpenChat={(alumniUser) => {
              setSelectedChatUser(alumniUser);
              setActiveTab("chat");
            }}
          />
        )}
        {activeTab === "chat" && (
          <ChatPage
            user={user}
            initialSelectedUser={selectedChatUser}
            onMessagesSeen={fetchUnreadCount}
          />
        )}
        {activeTab === "profile" && (
          <ProfilePage user={user} onProfileUpdated={(updated) => setUser(updated)} />
        )}
      </main>
    </div>
  );
}