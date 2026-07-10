import "dotenv/config";
import "./lib/error-capture";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { supabaseAdmin } from "./integrations/supabase/client.server";
import { GoogleGenAI } from "@google/genai";

const app = express();

// JSON parser for APIs
app.use(express.json());

// 1. Sitemap API Endpoint
app.get("/sitemap.xml", (req, res) => {
  const protocol = req.headers["x-forwarded-proto"] || req.protocol || "https";
  const host = req.get("host") || "";
  const baseUrl = host ? `${protocol}://${host}` : "";

  const paths = [
    "/",
    "/about",
    "/services",
    "/portfolio",
    "/testimonials",
    "/blog",
    "/ask-vincent",
    "/contact",
  ];

  const urls = paths
    .map(
      (p) =>
        `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq><priority>${p === "/" ? "1.0" : "0.8"}</priority></url>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

  res.header("Content-Type", "application/xml");
  res.header("Cache-Control", "public, max-age=3600");
  res.send(xml);
});

// 2. Chat AI Assistant API Endpoint
app.post("/api/chat", async (req, res) => {
  const geminiKey = process.env.GEMINI_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (!geminiKey && !groqKey) {
    return res.status(500).send("AI not configured (Missing GEMINI_API_KEY and GROQ_API_KEY)");
  }

  const { messages } = req.body;
  if (!Array.isArray(messages) || !messages.length) {
    return res.status(400).send("messages array is required");
  }

  // Load fresh context from Lovable Cloud
  let context = "";
  try {
    const supa = supabaseAdmin;
    const [{ data: profile }, { data: skills }, { data: projects }, { data: certs }] =
      await Promise.all([
        supa.from("profiles").select("*").limit(1).maybeSingle(),
        supa.from("skills").select("name,category,level").order("sort_order"),
        supa.from("projects").select("title,description,tech,live_url").order("sort_order"),
        supa.from("certificates").select("title,issuer,issued_at"),
      ]);

    context = [
      `# About Vincent`,
      profile
        ? `Name: ${profile.full_name}\nHeadline: ${profile.headline}\nLocation: ${profile.location}\nBio: ${profile.bio}\nEmail: ${profile.email}\nWhatsApp: ${profile.whatsapp}`
        : "",
      `\n# Services Offered`,
      `Website Development, Mobile App Development, AI Automation, AI Agent Development, Prompt Engineering, API Integration, Technical Consultation`,
      `\n# Skills`,
      (skills ?? []).map((s) => `- ${s.name} (${s.category}) — ${s.level}%`).join("\n"),
      `\n# Projects`,
      (projects ?? [])
        .map((p) => `- ${p.title}: ${p.description} [tech: ${(p.tech ?? []).join(", ")}]`)
        .join("\n"),
      `\n# Certifications`,
      (certs ?? []).map((c) => `- ${c.title} — ${c.issuer}`).join("\n") || "(none listed)",
    ].join("\n");
  } catch (e) {
    console.error("context load failed", e);
  }

  const system = `You are "Vincent AI", the AI assistant on Vincent Gyan's personal website (VinTechAI).
Answer concisely (under 200 words unless asked for detail), warmly, and in the first person on Vincent's behalf when describing his work.
Only use the verified information below; if asked something you don't know, say so and point to the Contact page.
Use markdown sparingly (lists, **bold**) when it helps.

CONTEXT:
${context}`;

  // Prefer Groq if configured; fall back to Gemini.
  // (Prevents failures when Gemini is temporarily unavailable / high demand.)
  if (groqKey) {
    try {
      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "system", content: system }, ...messages.slice(-12)],
          temperature: 0.6,
          max_tokens: 600,
        }),
      });

      if (!groqRes.ok) {
        const t = await groqRes.text();
        console.error("groq error", groqRes.status, t);
        // If Groq fails, try Gemini (if configured)
        if (!geminiKey) {
          return res.status(502).send(`AI error: ${groqRes.status}`);
        }
        throw new Error(`Groq failed with status ${groqRes.status}`);
      }

      const data = await groqRes.json();
      const reply = data?.choices?.[0]?.message?.content ?? "Sorry, no response.";
      return res.json({ reply });
    } catch (err) {
      console.error("Chat API execution error (Groq)", err);
      // continue to Gemini fallback below
    }
  }

  if (geminiKey) {
    try {
      const ai = new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // Map messages to Gemini contents format
      const contents = messages.slice(-12).map((m: any) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction: system,
          temperature: 0.6,
        },
      });

      const reply = response.text ?? "Sorry, no response.";
      return res.json({ reply });
    } catch (err) {
      console.error("Gemini API execution error", err);
      return res.status(500).send("Internal server error during chat completion (Gemini)");
    }
  } else {
    // Fallback to Groq API
    try {
      const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [{ role: "system", content: system }, ...messages.slice(-12)],
          temperature: 0.6,
          max_tokens: 600,
        }),
      });

      if (!groqRes.ok) {
        const t = await groqRes.text();
        console.error("groq error", groqRes.status, t);
        return res.status(502).send(`AI error: ${groqRes.status}`);
      }

      const data = await groqRes.json();
      const reply = data?.choices?.[0]?.message?.content ?? "Sorry, no response.";
      return res.json({ reply });
    } catch (err) {
      console.error("Chat API execution error (Groq)", err);
      return res.status(500).send("Internal server error during chat completion (Groq)");
    }
  }
});

// 3. Static asset serving / Vite routing (ONLY if not Vercel Serverless Function)
if (process.env.VERCEL !== "1") {
  const setupFrontend = async () => {
    if (process.env.NODE_ENV !== "production") {
      console.log("Starting development server with Vite middleware...");
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use(vite.middlewares);
    } else {
      console.log("Starting production server serving static dist folder...");
      const distPath = path.join(process.cwd(), "dist");
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }

    const PORT = 3000;
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://0.0.0.0:${PORT}`);
    });
  };

  setupFrontend().catch((err) => {
    console.error("Failed to start server", err);
  });
}

export default app;
