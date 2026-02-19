import mongoose from "mongoose";

const TeamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // Array of users
  },
  { timestamps: true }
);

const Team = mongoose.model("Team", TeamSchema);

export default Team;
