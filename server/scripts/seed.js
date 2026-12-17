import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const { default: mongoose } = await import("mongoose");
const { connectDB } = await import("../src/config/db.js");
const { default: Snippet } = await import("../src/models/Snippet.js");

const SAMPLE_SNIPPETS = [
  {
    title: "Remove Unused Docker Images & Containers",
    language: "Docker",
    description: "Clean up stopped containers and dangling images to free disk space.",
    code: "docker system prune -af --volumes",
    tags: ["docker", "cleanup", "devops"],
    isFavorite: true,
  },
  {
    title: "Safe JSON Parse with Fallback",
    language: "JavaScript",
    description: "Avoid runtime exceptions when parsing untrusted JSON strings.",
    code: `export function safeJsonParse(raw, fallback = null) {\n  try {\n    return JSON.parse(raw);\n  } catch {\n    return fallback;\n  }\n}`,
    tags: ["javascript", "json", "error-handling"],
    isFavorite: true,
  },
  {
    title: "Read Environment Variable with Default",
    language: "Python",
    description: "Fetch an env var cleanly with a fallback value.",
    code: `import os\n\nport = int(os.getenv("PORT", "8000"))`,
    tags: ["python", "env", "config"],
    isFavorite: false,
  },
  {
    title: "Find Duplicate Emails in SQL",
    language: "SQL",
    description: "List email addresses appearing more than once in a users table.",
    code: `SELECT email, COUNT(*) AS occurrences\nFROM users\nGROUP BY email\nHAVING COUNT(*) > 1;`,
    tags: ["sql", "duplicates", "query"],
    isFavorite: false,
  },
  {
    title: "Kill Process Listening on a Port (macOS)",
    language: "Bash",
    description: "Find and stop whatever process is occupying a local port.",
    code: `lsof -ti :5000 | xargs kill -9`,
    tags: ["bash", "macos", "ports"],
    isFavorite: false,
  },
];

const runSeed = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in server/.env");
    }

    await connectDB(process.env.MONGO_URI);
    await Snippet.deleteMany({});
    await Snippet.collection.dropIndexes().catch(() => {});
    await Snippet.syncIndexes();
    await Snippet.insertMany(SAMPLE_SNIPPETS);
    console.log(`Seeded ${SAMPLE_SNIPPETS.length} snippets successfully.`);
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
