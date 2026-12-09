const express = require("express");
const authMiddleware = require("../middleware/auth");
const Message = require("../models/Message");
const User = require("../models/User");

const router = express.Router();

// 1. Get Chat Users With Unread Count, Last Message & Last Message Time
router.get("/users", authMiddleware, async (req, res) => {
  try {
    const myId = req.user._id.toString();

    const messages = await Message.find({
      $or: [{ senderId: myId }, { receiverId: myId }]
    }).sort({ createdAt: -1 });

    const userIds = new Set();
    const unreadMap = {};
    const lastMsgMap = {};
    const lastTimeMap = {};

    messages.forEach((m) => {
      const sId = m.senderId.toString();
      const rId = m.receiverId.toString();
      const otherId = sId === myId ? rId : sId;

      userIds.add(otherId);

      // Pehla record hi latest message hai (createdAt: -1 sort ki wajah se)
      if (!lastMsgMap[otherId]) {
        lastMsgMap[otherId] = m.text;
        lastTimeMap[otherId] = m.createdAt;
      }

      if (rId === myId && !m.seen) {
        unreadMap[otherId] = (unreadMap[otherId] || 0) + 1;
      }
    });

    const users = await User.find({ _id: { $in: Array.from(userIds) } }).select("-password");

    const enrichedUsers = users.map((u) => {
      const idStr = u._id.toString();
      return {
        ...u.toObject(),
        unreadCount: unreadMap[idStr] || 0,
        lastMessage: lastMsgMap[idStr] || "",
        lastMessageTime: lastTimeMap[idStr] || null
      };
    });

    res.json(enrichedUsers);
  } catch (err) {
    res.status(500).json({ message: "Failed to load chat contacts", error: err.message });
  }
});

// 2. Get Total Unread Count for Left Sidebar Badge
router.get("/unread/total", authMiddleware, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiverId: req.user._id,
      seen: false
    });
    res.json({ totalUnread: count });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch unread count", error: err.message });
  }
});

// 3. Mark All Messages From a Specific User as Seen
router.put("/seen/:otherUserId", authMiddleware, async (req, res) => {
  try {
    await Message.updateMany(
      {
        senderId: req.params.otherUserId,
        receiverId: req.user._id,
        seen: false
      },
      { $set: { seen: true } }
    );
    res.json({ message: "Messages marked as seen" });
  } catch (err) {
    res.status(500).json({ message: "Failed to mark seen", error: err.message });
  }
});

// 4. Get Chat History Between Logged-in User & Target User
router.get("/:otherUserId", authMiddleware, async (req, res) => {
  try {
    const myId = req.user._id;
    const { otherUserId } = req.params;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: myId }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Failed to load messages", error: err.message });
  }
});

module.exports = router;