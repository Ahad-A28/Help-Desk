const { Markup } = require("telegraf");
const Ticket = require("../models/ticket.model");

module.exports = (bot) => {
  const ADMINS = process.env.ADMINS ? process.env.ADMINS.split(",") : [];

  bot.start((ctx) => {
    if (ADMINS.includes(ctx.from.id.toString())) return; // Skip admins
    ctx.reply("👋 Welcome Staff!", Markup.keyboard([
      ["📝 Raise Ticket", "📂 My Tickets"]
    ]).resize());
  });

  // Raise Ticket
  bot.hears("📝 Raise Ticket", (ctx) => {
    ctx.session.raisingTicket = true;
    ctx.reply("✍️ Please type your query...");
  });

  bot.on("text", async (ctx) => {
    if (ctx.session?.raisingTicket) {
      const ticket = new Ticket({
        staffId: ctx.from.id,
        query: ctx.message.text,
      });
      await ticket.save();

      ctx.reply(`✅ Ticket created with ID: ${ticket._id}`);
      ctx.session.raisingTicket = false;
    }
  });

  // My Tickets
  bot.hears("📂 My Tickets", async (ctx) => {
    const tickets = await Ticket.find({ staffId: ctx.from.id });
    if (tickets.length === 0) return ctx.reply("📭 No tickets yet.");

    for (const t of tickets) {
      await ctx.reply(`🎫 #${t._id}\n📝 ${t.query}\n📌 Status: ${t.status}`);
    }
  });
};
