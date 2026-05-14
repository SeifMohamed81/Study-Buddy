import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  subject: String,
  time: String,
  duration: String,
  gender: String,
  link: String,
  expiresAt: Date,
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  participants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
});

export default mongoose.model("Session", sessionSchema);