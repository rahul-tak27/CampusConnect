const express = require("express");
const authMiddleware = require("../middleware/auth");
const Job = require("../models/Job");

const router = express.Router();

// Skill Match Percentage Calculate Karne Ka Logic
const calculateMatchScore = (userSkills = [], requiredSkills = []) => {
  if (!requiredSkills || requiredSkills.length === 0) return 100;
  if (!userSkills || userSkills.length === 0) return 0;

  const normalizedUserSkills = userSkills.map((s) => s.toLowerCase().trim());
  let matchedCount = 0;

  requiredSkills.forEach((reqSkill) => {
    const target = reqSkill.toLowerCase().trim();
    if (
      normalizedUserSkills.some(
        (uSkill) => uSkill === target || uSkill.includes(target) || target.includes(uSkill)
      )
    ) {
      matchedCount++;
    }
  });

  return Math.round((matchedCount / requiredSkills.length) * 100);
};

// 1. Post a New Job (Sirf Alumni post kar sakte hain)
router.post("/create", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "alumni") {
      return res.status(403).json({ message: "Only alumni can post jobs or internships." });
    }

    const { title, company, location, type, description, requiredSkills } = req.body;

    const newJob = new Job({
      postedBy: req.user._id,
      title,
      company: company || req.user.company,
      location: location || "Remote",
      type: type || "Internship",
      description,
      requiredSkills: requiredSkills || []
    });

    await newJob.save();
    const populatedJob = await Job.findById(newJob._id).populate(
      "postedBy",
      "name email company designation profilePic"
    );

    res.status(201).json({ message: "Job posted successfully!", job: populatedJob });
  } catch (err) {
    res.status(500).json({ message: "Failed to post job", error: err.message });
  }
});

// 2. Get All Jobs with Profile Match Score
router.get("/all", authMiddleware, async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate("postedBy", "name email company designation profilePic branch batch")
      .sort({ createdAt: -1 });

    const userSkills = req.user.skills || [];

    const jobsWithScore = jobs.map((job) => {
      const matchScore = calculateMatchScore(userSkills, job.requiredSkills);
      return {
        ...job.toObject(),
        matchScore
      };
    });

    res.json(jobsWithScore);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch jobs", error: err.message });
  }
});

// 3. Delete Own Job Post (Alumni)
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, postedBy: req.user._id });
    if (!job) return res.status(404).json({ message: "Job not found or unauthorized" });
    res.json({ message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed", error: err.message });
  }
});

module.exports = router;