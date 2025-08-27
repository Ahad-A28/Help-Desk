require("dotenv").config();
const { Telegraf } = require("telegraf");
const connectDB = require("./src/db/db");
const setupBot = require("./src/app");

// Debug: Check if BOT_TOKEN is loaded
if (!process.env.BOT_TOKEN) {
  console.error("❌ BOT_TOKEN is missing! Please check your .env file.");
  process.exit(1);
} else {
  console.log("✅ BOT_TOKEN found:", process.env.BOT_TOKEN.slice(0, 10) + "..."); // Hide full token for safety
}

const bot = new Telegraf(process.env.BOT_TOKEN);

// Debug: DB connection
console.log("⏳ Connecting to MongoDB...");
connectDB()
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => {
    console.error("❌ MongoDB connection failed:", err);
    process.exit(1);
  });

// Debug: Bot setup
console.log("⚙️ Setting up bot handlers...");
setupBot(bot);

// Debug: Bot launching
console.log("🚀 Launching bot...");
bot.launch()
  .then(() => console.log("🤖 Bot started successfully!"))
  .catch(err => {
    console.error("❌ Bot launch failed:", err);
    process.exit(1);
  });

// Graceful stop
process.once("SIGINT", () => {
  console.log("🛑 Stopping bot (SIGINT)...");
  bot.stop("SIGINT");
});
process.once("SIGTERM", () => {
  console.log("🛑 Stopping bot (SIGTERM)...");
  bot.stop("SIGTERM");
});
