import express from "express"
import cors from "cors"
import { Webhook } from "svix"
import dotenv from "dotenv"
import bodyParser from "body-parser"
import mongoose from "mongoose"
import { clerkMiddleware } from "@clerk/express"
import Note from "./models/Note.js"
import User from "./models/User.js"
import { customRequireAuth } from "./middleware/requireAuth.js"

dotenv.config()

const app = express()
app.use(cors())
app.use(clerkMiddleware())

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/clerk-notes")
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

app.get("/", (req, res) => {
    res.send("Hello World!")
})

// 1. Webhook route must come BEFORE app.use(express.json())
// 2. Use express.raw() to get the raw buffer
app.post("/clerk/webhook", bodyParser.raw({ type: "application/json" }), async (req, res) => {
    const payload = req.body;
    const headers = req.headers;

    const wh = new Webhook(WEBHOOK_SECRET);

    let msg;
    try {
        msg = wh.verify(payload, headers);
    } catch (err) {
        return res.status(400).json({});
    }

    const { id, ...attributes } = msg.data;
    const eventType = msg.type;

    try {
        switch (eventType) {
            case "user.created":
                // Get the primary email
                const emailCreated = attributes.email_addresses && attributes.email_addresses.length > 0 
                    ? attributes.email_addresses[0].email_address 
                    : "";

                await User.create({ 
                    clerkId: id,
                    email: emailCreated,
                    firstName: attributes.first_name,
                    lastName: attributes.last_name,
                    imageUrl: attributes.image_url
                });
                console.log("User created in DB:", id);
                break;

            case "user.updated":
                const emailUpdated = attributes.email_addresses && attributes.email_addresses.length > 0 
                    ? attributes.email_addresses[0].email_address 
                    : "";

                await User.findOneAndUpdate(
                    { clerkId: id },
                    { 
                        email: emailUpdated,
                        firstName: attributes.first_name,
                        lastName: attributes.last_name,
                        imageUrl: attributes.image_url
                    },
                    { new: true, upsert: true } // Upsert in case the created event was missed
                );
                console.log("User updated in DB:", id);
                break;

            case "user.deleted":
                await User.findOneAndDelete({ clerkId: id });
                console.log("User deleted from DB:", id);
                break;

            default:
                console.log("Unhandled event type:", eventType);
                break;
        }

        res.json({ success: true });
    } catch (dbError) {
        console.error("Database error in webhook:", dbError);
        // We return 200 to Clerk even on DB errors so they don't keep retrying if it's our DB's fault,
        // unless you want Clerk to retry on DB failures. Usually better to log and alert.
        res.status(500).json({ error: "Internal database error" });
    }
});
// Any normal routes that need standard JSON parsing should go below here
app.use(express.json())

// --- Notes CRUD Routes ---
app.get("/notes", customRequireAuth, async (req, res) => {
    try {
        const notes = await Note.find({ userId: req.userId }).sort({ createdAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post("/notes", customRequireAuth, async (req, res) => {
    try {
        const { title, content } = req.body;
        if (!title || !content) return res.status(400).json({ error: "Title and content are required" });

        const note = await Note.create({
            title,
            content,
            userId: req.userId
        });
        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete("/notes/:id", customRequireAuth, async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        if (!note) return res.status(404).json({ error: "Note not found" });
        res.json({ success: true, message: "Note deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put("/notes/:id", customRequireAuth, async (req, res) => {
    try {
        const { title, content } = req.body;
        const note = await Note.findOneAndUpdate(
            { _id: req.params.id, userId: req.userId },
            { title, content },
            { new: true }
        );
        if (!note) return res.status(404).json({ error: "Note not found" });
        res.json(note);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => {
    console.log("Server is running on port 3000")
})