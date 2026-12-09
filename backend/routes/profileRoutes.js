const express = require("express");
const authMiddleware = require("../middleware/auth");
const User = require("../models/User");

const router = express.Router();

// Get Logged-in User Profile
router.get("/me", authMiddleware, async (req, res) => {
  res.json(req.user);
});

// Get Any User Profile by ID
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
});

// Update Logged-in User Profile
router.put("/update", authMiddleware, async (req, res) => {
  try {
    const allowedUpdates = [
      "name",
      "phone",
      "profilePic",
      "branch",
      "batch",
      "company",
      "designation",
      "skills",
      "bio",
      "resumeLink",
      "githubLink",
      "linkedinLink"
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        req.user[field] = req.body[field];
      }
    });

    await req.user.save();
    res.json({ message: "Profile updated successfully!", user: req.user });
  } catch (err) {
    res.status(500).json({ message: "Profile update failed", error: err.message });
  }
});

module.exports = router;