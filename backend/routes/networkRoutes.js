const express = require("express");
const authMiddleware = require("../middleware/auth");
const User = require("../models/User");
const ConnectionRequest = require("../models/ConnectionRequest");

const router = express.Router();

// 1. Explore Feed: Jinhe abhi tak request nahi bheji ya ignore nahi kiya
router.get("/explore", authMiddleware, async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    const existingRequests = await ConnectionRequest.find({
      $or: [{ fromUserId: loggedInUserId }, { toUserId: loggedInUserId }]
    });

    const hideUserIds = new Set([loggedInUserId.toString()]);
    existingRequests.forEach((reqItem) => {
      hideUserIds.add(reqItem.fromUserId.toString());
      hideUserIds.add(reqItem.toUserId.toString());
    });

    const users = await User.find({
      _id: { $nin: Array.from(hideUserIds) }
    }).select("-password");

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to load explore feed", error: err.message });
  }
});

// 2. Send Connection Request ("interested") ya "ignored"
router.post("/request/send/:status/:toUserId", authMiddleware, async (req, res) => {
  try {
    const fromUserId = req.user._id;
    const { status, toUserId } = req.params;

    if (!["interested", "ignored"].includes(status)) {
      return res.status(400).json({ message: "Invalid status type" });
    }

    if (fromUserId.toString() === toUserId) {
      return res.status(400).json({ message: "Cannot send request to yourself" });
    }

    const existing = await ConnectionRequest.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId }
      ]
    });

    if (existing) {
      return res.status(400).json({ message: "Connection request already exists" });
    }

    const newRequest = new ConnectionRequest({ fromUserId, toUserId, status });
    await newRequest.save();

    res.status(201).json({
      message: status === "interested" ? "Connection request sent!" : "Profile ignored",
      request: newRequest
    });
  } catch (err) {
    res.status(500).json({ message: "Action failed", error: err.message });
  }
});

// 3. Get Pending Received Requests (Jo doosron ne aapko bheji hain)
router.get("/requests/received", authMiddleware, async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      toUserId: req.user._id,
      status: "interested"
    }).populate("fromUserId", "-password");

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch received requests", error: err.message });
  }
});

// 4. Get Pending Sent Requests (Jo aapne doosron ko bheji hain)
router.get("/requests/sent", authMiddleware, async (req, res) => {
  try {
    const requests = await ConnectionRequest.find({
      fromUserId: req.user._id,
      status: "interested"
    }).populate("toUserId", "-password");

    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch sent requests", error: err.message });
  }
});

// 5. Cancel / Withdraw a Sent Request
router.delete("/request/cancel/:requestId", authMiddleware, async (req, res) => {
  try {
    const deleted = await ConnectionRequest.findOneAndDelete({
      _id: req.params.requestId,
      fromUserId: req.user._id,
      status: "interested"
    });

    if (!deleted) {
      return res.status(404).json({ message: "Pending request not found" });
    }

    res.json({ message: "Request withdrawn successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to cancel request", error: err.message });
  }
});

// 6. Review Request: "accepted" ya "rejected"
router.post("/request/review/:status/:requestId", authMiddleware, async (req, res) => {
  try {
    const { status, requestId } = req.params;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid review status" });
    }

    const request = await ConnectionRequest.findOne({
      _id: requestId,
      toUserId: req.user._id,
      status: "interested"
    });

    if (!request) {
      return res.status(404).json({ message: "Pending request not found" });
    }

    request.status = status;
    await request.save();

    res.json({ message: `Request ${status}!`, request });
  } catch (err) {
    res.status(500).json({ message: "Failed to review request", error: err.message });
  }
});

// 7. Get All Accepted Connections
router.get("/connections", authMiddleware, async (req, res) => {
  try {
    const loggedInUserId = req.user._id;

    const connections = await ConnectionRequest.find({
      $or: [
        { fromUserId: loggedInUserId, status: "accepted" },
        { toUserId: loggedInUserId, status: "accepted" }
      ]
    })
      .populate("fromUserId", "-password")
      .populate("toUserId", "-password");

    const connectedUsers = connections.map((row) =>
      row.fromUserId._id.toString() === loggedInUserId.toString()
        ? row.toUserId
        : row.fromUserId
    );

    res.json(connectedUsers);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch connections", error: err.message });
  }
});

module.exports = router;