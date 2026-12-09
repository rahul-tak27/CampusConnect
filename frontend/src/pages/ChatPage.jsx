import { useEffect, useRef, useState } from "react";
import { Send, FileText, ExternalLink, UserCheck, MessageSquare, Search } from "lucide-react";
import API from "../api";
import { socket } from "../App";
import UserProfileViewPage from "./UserProfileViewPage";

export default function ChatPage({ user, initialSelectedUser, onMessagesSeen }) {
  const [contacts, setContacts] = useState([]);
  const [activeUser, setActiveUser] = useState(initialSelectedUser || null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [attachResume, setAttachResume] = useState(false);
  const [viewingProfile, setViewingProfile] = useState(null);
  const messagesEndRef = useRef(null);

  // Contacts ko latest chat ke hisaab se top par sort karne ka helper
  const sortByLatestChat = (list) => {
    return [...list].sort((a, b) => {
      const timeA = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
      const timeB = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
      return timeB - timeA;
    });
  };

  // Load Contacts with Unread Count, Last Message & Latest Timestamp
  const loadContacts = async () => {
    try {
      const [connRes, chatUsersRes] = await Promise.all([
        API.get("/network/connections"),
        API.get("/chat/users")
      ]);

      const mergedMap = new Map();

      connRes.data.forEach((u) => {
        if (u && u._id !== user._id) {
          mergedMap.set(u._id, {
            ...u,
            unreadCount: 0,
            lastMessage: "",
            lastMessageTime: null
          });
        }
      });

      chatUsersRes.data.forEach((u) => {
        if (u && u._id !== user._id) {
          mergedMap.set(u._id, u);
        }
      });

      if (
        initialSelectedUser &&
        initialSelectedUser._id !== user._id &&
        !mergedMap.has(initialSelectedUser._id)
      ) {
        mergedMap.set(initialSelectedUser._id, {
          ...initialSelectedUser,
          unreadCount: 0,
          lastMessage: "",
          lastMessageTime: new Date().toISOString()
        });
      }

      const sortedList = sortByLatestChat(Array.from(mergedMap.values()));
      setContacts(sortedList);

      if (initialSelectedUser) {
        setActiveUser(initialSelectedUser);
      } else if (!activeUser && sortedList.length > 0) {
        setActiveUser(sortedList[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadContacts();
  }, [initialSelectedUser]);

  // Mark messages as seen & fetch chat history when opening a conversation
  const openConversation = async (targetUser) => {
    if (!targetUser) return;
    try {
      await API.put(`/chat/seen/${targetUser._id}`);
      const { data } = await API.get(`/chat/${targetUser._id}`);
      setMessages(data);

      // Seen hote hi bold hatakar normal kar dein
      setContacts((prev) =>
        prev.map((c) => (c._id === targetUser._id ? { ...c, unreadCount: 0 } : c))
      );
      if (onMessagesSeen) onMessagesSeen();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeUser) {
      openConversation(activeUser);
    }
  }, [activeUser]);

  // Listen for real-time incoming/outgoing messages
  useEffect(() => {
    const handleReceive = async (msg) => {
      const isCurrentChat =
        activeUser &&
        ((msg.senderId === activeUser._id && msg.receiverId === user._id) ||
          (msg.senderId === user._id && msg.receiverId === activeUser._id));

      if (isCurrentChat) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });

        if (msg.senderId === activeUser._id) {
          await API.put(`/chat/seen/${activeUser._id}`);
          if (onMessagesSeen) onMessagesSeen();
        }
      }

      loadContacts();
    };

    socket.on("receive_message", handleReceive);
    return () => socket.off("receive_message", handleReceive);
  }, [activeUser, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() || !activeUser) return;

    socket.emit("send_message", {
      senderId: user._id,
      receiverId: activeUser._id,
      text: text.trim(),
      resumeLink: attachResume && user.resumeLink ? user.resumeLink : ""
    });

    setText("");
    setAttachResume(false);
  };

  const formatUrl = (url) => {
    if (!url) return "";
    return url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;
  };

  const filteredContacts = contacts.filter((c) =>
    c.name?.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  if (viewingProfile) {
    return (
      <UserProfileViewPage
        targetUser={viewingProfile}
        contextType="connected"
        onBack={() => setViewingProfile(null)}
      />
    );
  }

  return (
    <div className="max-w-5xl h-[calc(100vh-4rem)] bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex shadow-xl">
      {/* Left Contacts Sidebar */}
      <div className="w-72 shrink-0 border-r border-slate-800 flex flex-col bg-slate-900/60">
        <div className="p-4 border-b border-slate-800 space-y-3">
          <div>
            <h2 className="text-lg font-bold text-white">Messages</h2>
            <p className="text-xs text-slate-400 mt-0.5">Direct & Alumni Job Chats</p>
          </div>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
          {filteredContacts.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              No conversations found. Connect with someone or click "Message" on an Alumni Job post!
            </div>
          ) : (
            filteredContacts.map((person) => {
              const isSelected = activeUser?._id === person._id;
              const hasUnread = (person.unreadCount || 0) > 0;

              return (
                <button
                  key={person._id}
                  onClick={() => setActiveUser(person)}
                  className={`w-full p-3.5 flex items-center gap-3 text-left transition cursor-pointer ${
                    isSelected
                      ? "bg-indigo-600/20 border-l-2 border-indigo-500"
                      : "hover:bg-slate-800/50"
                  }`}
                >
                  {person.profilePic ? (
                    <img
                      src={person.profilePic}
                      alt={person.name}
                      className="w-10 h-10 rounded-xl object-cover border border-indigo-500/30 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-sm font-bold text-indigo-400 shrink-0">
                      {person.name?.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm truncate ${
                        hasUnread ? "font-bold text-white" : "font-normal text-slate-300"
                      }`}
                    >
                      {person.name}
                    </p>
                    <p
                      className={`text-[11px] truncate ${
                        hasUnread ? "font-bold text-slate-100" : "font-normal text-slate-400"
                      }`}
                    >
                      {person.lastMessage
                        ? person.lastMessage
                        : `${person.role}${person.company ? ` • ${person.company}` : ""}`}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Active Chat Window */}
      <div className="flex-1 flex flex-col bg-slate-950/40">
        {!activeUser ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-6">
            <MessageSquare size={36} className="text-slate-600 mb-3" />
            <p className="text-sm font-medium text-slate-300">Select a conversation to start chatting</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {activeUser.profilePic ? (
                  <img
                    src={activeUser.profilePic}
                    alt={activeUser.name}
                    className="w-10 h-10 rounded-xl object-cover border border-indigo-500/30"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center font-bold text-indigo-400">
                    {activeUser.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-bold text-white">{activeUser.name}</h3>
                  <p className="text-xs text-slate-400 capitalize">
                    {activeUser.role} {activeUser.branch ? `• ${activeUser.branch}` : ""}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setViewingProfile(activeUser)}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                <UserCheck size={14} className="text-indigo-400" />
                View Profile
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-5 overflow-y-auto space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-xs text-slate-500 my-10">
                  Say hello to {activeUser.name}! You can also attach your resume link below.
                </div>
              ) : (
                messages.map((m, idx) => {
                  const isMine = m.senderId === user._id;
                  return (
                    <div
                      key={m._id || idx}
                      className={`flex flex-col max-w-md ${
                        isMine ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          isMine
                            ? "bg-indigo-600 text-white rounded-br-sm"
                            : "bg-slate-800 text-slate-100 rounded-bl-sm"
                        }`}
                      >
                        <p className="whitespace-pre-line">{m.text}</p>

                        {m.resumeLink && (
                          <a
                            href={formatUrl(m.resumeLink)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`mt-2 flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition ${
                              isMine
                                ? "bg-indigo-700/70 border-indigo-400/30 text-white hover:bg-indigo-700"
                                : "bg-slate-900 border-slate-700 text-indigo-400 hover:text-indigo-300"
                            }`}
                          >
                            <FileText size={13} />
                            View Attached Resume
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 mt-1 px-1">
                        {m.createdAt
                          ? new Date(m.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit"
                            })
                          : "Just now"}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-4 bg-slate-900 border-t border-slate-800 space-y-2.5">
              {user.resumeLink && (
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setAttachResume(!attachResume)}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition cursor-pointer ${
                      attachResume
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/40"
                        : "bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600"
                    }`}
                  >
                    <FileText size={13} />
                    {attachResume ? "Resume Link Attached ✓" : "Attach My Resume Link"}
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2.5">
                <input
                  type="text"
                  placeholder={`Message ${activeUser.name}...`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-xl transition cursor-pointer"
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}