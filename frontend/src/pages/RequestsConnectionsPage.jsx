import { useEffect, useState } from "react";
import { Check, X, MessageSquare, Briefcase, GraduationCap, Search, Clock } from "lucide-react";
import API from "../api";
import UserProfileViewPage from "./UserProfileViewPage";

export default function RequestsConnectionsPage({ onOpenChat }) {
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [connections, setConnections] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedProfile, setSelectedProfile] = useState(null);

  const fetchData = async () => {
    try {
      const [recRes, sentRes, connRes] = await Promise.all([
        API.get("/network/requests/received"),
        API.get("/network/requests/sent"),
        API.get("/network/connections")
      ]);
      setReceivedRequests(recRes.data);
      setSentRequests(sentRes.data);
      setConnections(connRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReview = async (status, requestId) => {
    try {
      await API.post(`/network/request/review/${status}/${requestId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update request");
    }
  };

  const handleCancelSent = async (requestId) => {
    try {
      await API.delete(`/network/request/cancel/${requestId}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel request");
    }
  };

  if (selectedProfile) {
    return (
      <UserProfileViewPage
        targetUser={selectedProfile.user}
        contextType={selectedProfile.type}
        onBack={() => setSelectedProfile(null)}
        onOpenChat={onOpenChat}
      />
    );
  }

  const filteredConnections = connections.filter(
    (conn) =>
      conn.name?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      conn.company?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      conn.branch?.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  if (loading) {
    return <div className="text-slate-400">Loading requests & connections...</div>;
  }

  return (
    <div className="max-w-4xl space-y-8">
      {/* Section 1: Received Connection Requests */}
      <div>
        <h2 className="text-xl font-bold text-white mb-1">
          Received Requests ({receivedRequests.length})
        </h2>
        <p className="text-sm text-slate-400 mb-4">
          Students and alumni who want to connect with you
        </p>

        {receivedRequests.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-sm text-slate-400">
            No pending received requests.
          </div>
        ) : (
          <div className="space-y-3">
            {receivedRequests.map((reqItem) => {
              const sender = reqItem.fromUserId;
              if (!sender) return null;
              return (
                <div
                  key={reqItem._id}
                  onClick={() => setSelectedProfile({ user: sender, type: "pending" })}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    {sender.profilePic ? (
                      <img
                        src={sender.profilePic}
                        alt={sender.name}
                        className="w-12 h-12 rounded-xl object-cover border border-indigo-500/30"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-lg font-bold text-indigo-400">
                        {sender.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-white group-hover:text-indigo-400 transition">
                          {sender.name}
                        </h3>
                        <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                          {sender.role}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {sender.branch} {sender.batch ? `• ${sender.batch}` : ""}{" "}
                        {sender.company ? `• ${sender.designation} at ${sender.company}` : ""}
                      </p>
                    </div>
                  </div>

                  <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2.5">
                    <button
                      onClick={() => handleReview("rejected", reqItem._id)}
                      className="flex items-center gap-1.5 bg-slate-800 hover:bg-red-500/20 text-slate-300 hover:text-red-400 text-xs font-medium px-4 py-2 rounded-xl transition cursor-pointer"
                    >
                      <X size={15} />
                      Reject
                    </button>
                    <button
                      onClick={() => handleReview("accepted", reqItem._id)}
                      className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-4 py-2 rounded-xl transition cursor-pointer"
                    >
                      <Check size={15} />
                      Accept
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Sent Requests (Pending Approval) */}
      <div>
        <h2 className="text-xl font-bold text-white mb-1">
          Sent Requests ({sentRequests.length})
        </h2>
        <p className="text-sm text-slate-400 mb-4">
          Requests you have sent that are waiting for approval
        </p>

        {sentRequests.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-sm text-slate-400">
            No pending sent requests.
          </div>
        ) : (
          <div className="space-y-3">
            {sentRequests.map((reqItem) => {
              const receiver = reqItem.toUserId;
              if (!receiver) return null;
              return (
                <div
                  key={reqItem._id}
                  onClick={() => setSelectedProfile({ user: receiver, type: "pending" })}
                  className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    {receiver.profilePic ? (
                      <img
                        src={receiver.profilePic}
                        alt={receiver.name}
                        className="w-12 h-12 rounded-xl object-cover border border-indigo-500/30"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-lg font-bold text-indigo-400">
                        {receiver.name?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-white group-hover:text-indigo-400 transition">
                          {receiver.name}
                        </h3>
                        <span className="px-2 py-0.5 text-[10px] font-semibold uppercase rounded-full bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                          {receiver.role}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {receiver.branch} {receiver.batch ? `• ${receiver.batch}` : ""}{" "}
                        {receiver.company ? `• ${receiver.designation} at ${receiver.company}` : ""}
                      </p>
                    </div>
                  </div>

                  <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl">
                      <Clock size={13} />
                      Pending
                    </span>
                    <button
                      onClick={() => handleCancelSent(reqItem._id)}
                      className="text-xs text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-red-500/10 px-3 py-1.5 rounded-xl transition cursor-pointer"
                    >
                      Withdraw
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 3: My Connections with Name Search */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-0.5">
              My Connections ({connections.length})
            </h2>
            <p className="text-sm text-slate-400">
              Click on any connection to view their profile & portfolio links
            </p>
          </div>

          {connections.length > 0 && (
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search connection by name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}
        </div>

        {connections.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-sm text-slate-400">
            You haven't connected with anyone yet. Go to "Explore Network" to connect!
          </div>
        ) : filteredConnections.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-sm text-slate-400">
            No connection found matching "{searchQuery}".
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredConnections.map((conn) => (
              <div
                key={conn._id}
                onClick={() => setSelectedProfile({ user: conn, type: "connected" })}
                className="bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-4 flex items-center justify-between gap-3 transition cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {conn.profilePic ? (
                    <img
                      src={conn.profilePic}
                      alt={conn.name}
                      className="w-11 h-11 rounded-xl object-cover border border-indigo-500/30 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-base font-bold text-indigo-400 shrink-0">
                      {conn.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-white group-hover:text-indigo-400 transition truncate">
                      {conn.name}
                    </h3>
                    <p className="text-xs text-slate-400 capitalize flex items-center gap-1 mt-0.5 truncate">
                      {conn.role === "alumni" ? <Briefcase size={12} /> : <GraduationCap size={12} />}
                      {conn.role === "alumni" && conn.company
                        ? `${conn.designation || "Alumni"} at ${conn.company}`
                        : `${conn.branch || "Student"} ${conn.batch ? `• ${conn.batch}` : ""}`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenChat(conn);
                  }}
                  className="shrink-0 flex items-center gap-1.5 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-xs font-medium px-3 py-2 rounded-xl transition cursor-pointer"
                >
                  <MessageSquare size={14} />
                  Message
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}