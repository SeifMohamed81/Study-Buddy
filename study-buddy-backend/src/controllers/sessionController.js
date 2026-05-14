import Session from "../models/Session.js";
import User from "../models/User.js";

// Create Session
export const createSession = async (req, res) => {
  try {
    const { subject, time, duration, gender, link, expiresAt } = req.body;

    if (!subject || !time || !link) {
      return res.status(400).json({ message: "Subject, time, and link are required" });
    }

    const session = await Session.create({
      subject,
      time,
      duration,
      gender,
      link,
      expiresAt,
      creator: req.user.id,
      participants: [],
    });

    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get All Sessions (with auto-delete expired)
export const getSessions = async (req, res) => {
  try {
    
    await Session.deleteMany({ expiresAt: { $lt: new Date() } });

    const sessions = await Session.find().sort({ time: 1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get Single Session
export const getSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Join Session 
export const joinSession = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const session = await Session.findById(id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    
    if (session.expiresAt && new Date() > session.expiresAt) {
      return res.status(400).json({ message: "This session has expired", eligible: false });
    }

    // Check Gender Eligibility 
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const eligible =
      session.gender === "mixed" ||
      (session.gender === "male"   && user.gender === "male") ||
      (session.gender === "female" && user.gender === "female");

    if (!eligible) {
      return res.json({ eligible: false });
    }

    
    if (!session.participants.includes(userId)) {
      session.participants.push(userId);
      await session.save();
    }

    res.json({ eligible: true, link: session.link });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};