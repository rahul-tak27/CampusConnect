const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, default: "" },
    password: { type: String, required: true },
    role: { type: String, enum: ["student", "alumni"], required: true },
    profilePic: { type: String, default: "" },
    branch: { type: String, default: "" },
    batch: { type: String, default: "" },
    company: { type: String, default: "" },
    designation: { type: String, default: "" },
    skills: [{ type: String }],
    bio: { type: String, default: "" },
    resumeLink: { type: String, default: "" },
    githubLink: { type: String, default: "" },
    linkedinLink: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);