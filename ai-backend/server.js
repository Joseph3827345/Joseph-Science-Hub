import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://192.168.18.2:5500"
    ],
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json({ limit: "20kb" }));

// Supabase authentication client
const supabaseAuth = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY
);

// Secure administrator client
const supabaseAdmin = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
);

// Groq AI client
const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1"
});

// Backend status
app.get("/", (req, res) => {
    res.send("Joseph Science Hub AI Tutor backend is running.");
});


// Verify administrator
async function verifyAdmin(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Authentication required."
            });
        }

        const token = authHeader.split(" ")[1];

        const { data, error } = await supabaseAuth.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({
                error: "Invalid or expired session."
            });
        }

        const { data: roleData, error: roleError } =
            await supabaseAdmin
                .from("lms_user_roles")
                .select("role")
                .eq("user_id", data.user.id)
                .maybeSingle();

        if (roleError) {
            throw roleError;
        }

        if (roleData?.role !== "admin") {
            return res.status(403).json({
                error: "Administrator permission required."
            });
        }

        req.user = data.user;
        next();

    } catch (error) {
        console.error("Administrator verification error:", error.message);

        return res.status(500).json({
            error: "Unable to verify administrator permissions."
        });
    }
}


// GET: Registered users
app.get("/api/admin/users", verifyAdmin, async (req, res) => {
    try {
        const { data, error } =
            await supabaseAdmin.auth.admin.listUsers({
                page: 1,
                perPage: 1000
            });

        if (error) {
            throw error;
        }

        const users = data.users || [];

        if (users.length === 0) {
            return res.json({ users: [] });
        }

        const userIds = users.map(user => user.id);

        const { data: roles, error: roleError } =
            await supabaseAdmin
                .from("lms_user_roles")
                .select("user_id, role")
                .in("user_id", userIds);

        if (roleError) {
            throw roleError;
        }

        const roleMap = {};

        (roles || []).forEach(item => {
            roleMap[item.user_id] = item.role;
        });

        const formattedUsers = users.map(user => ({
            id: user.id,
            fullName:
                user.user_metadata?.full_name ||
                user.user_metadata?.fullName ||
                "Unnamed",
            email: user.email || "No email",
            role: roleMap[user.id] || "Unassigned"
        }));

        return res.json({
            users: formattedUsers
        });

    } catch (error) {
        console.error("Load users error:", error.message);

        return res.status(500).json({
            error: "Unable to load registered users."
        });
    }
});
// POST: Invite a new user
app.post("/api/admin/users", verifyAdmin, async (req, res) => {
    try {
        const { email, fullName, role } = req.body;

        const allowedRoles = ["teacher", "student", "parent"];

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof fullName !== "string" ||
            !fullName.trim() ||
            !allowedRoles.includes(role)
        ) {
            return res.status(400).json({
                error: "Please provide a valid email, full name and role."
            });
        }

        const { data, error } =
            await supabaseAdmin.auth.admin.inviteUserByEmail(
                email.trim(),
                {
                    data: {
                        full_name: fullName.trim(),
                        role: role
                    }
                }
            );

        if (error) {
            return res.status(400).json({
                error: error.message
            });
        }

        const newUser = data.user;

        const { error: roleError } = await supabaseAdmin
            .from("lms_user_roles")
            .insert({
                user_id: newUser.id,
                role: role,
                assigned_by: req.user.id
            });

        if (roleError) {
            await supabaseAdmin.auth.admin.deleteUser(newUser.id);

            throw roleError;
        }

        return res.status(201).json({
            message: "User invited successfully.",
            user: {
                id: newUser.id,
                email: newUser.email,
                role: role
            }
        });

    } catch (error) {
        console.error("User invitation error:", error.message);

        return res.status(500).json({
            error: "Unable to register the user."
        });
    }
});


// AI Tutor
app.post("/api/chat", async (req, res) => {
    try {
        const { message } = req.body;

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                error: "Please enter a question."
            });
        }

        const completion = await client.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
                {
                    role: "system",
                    content:
                        "You are Joseph Science Hub AI Tutor. Teach Physics, Chemistry and Biology clearly and accurately. Explain concepts step by step, show calculations where relevant, and support Kenyan secondary school science revision. Encourage understanding rather than memorisation. If uncertain, say so rather than inventing facts."
                },
                {
                    role: "user",
                    content: message.trim()
                }
            ],
            temperature: 0.4,
            max_tokens: 1000
        });

        return res.json({
            reply:
                completion.choices[0]?.message?.content ||
                "Sorry, I could not generate an answer."
        });

    } catch (error) {
        console.error("Groq AI error:", error.message);

        return res.status(500).json({
            error: "The AI tutor could not answer right now. Please try again."
        });
    }
});


// Start server
app.listen(PORT, () => {
    console.log(
        `Joseph Science Hub AI Tutor running at http://localhost:${PORT}`
    );
});