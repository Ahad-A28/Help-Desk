const { Markup } = require("telegraf");
const Ticket = require("../models/ticket.model");

module.exports = (bot) => {
  const ADMINS = process.env.ADMINS ? process.env.ADMINS.split(",") : [];

  // Admin Menu
  bot.start((ctx) => {
    if (!ADMINS.includes(ctx.from.id.toString())) return;
    ctx.reply("👋 Welcome Admin!", Markup.keyboard([
      ["📂 Open Tickets", "✅ Closed Tickets"],
      ["📩 Answer Ticket"]
    ]).resize());
  });

  // Pagination helper
  async function sendTickets(ctx, page = 1, status = "open") {
    const limit = 5;
    const skip = (page - 1) * limit;
    const tickets = await Ticket.find({ status }).skip(skip).limit(limit);
    const total = await Ticket.countDocuments({ status });
    const totalPages = Math.ceil(total / limit);

    if (tickets.length === 0) {
      return ctx.reply(`📭 No ${status} tickets.`);
    }

    for (const t of tickets) {
      await ctx.reply(
        `🎫 #${t._id}\n👤 Staff: ${t.staffId}\n📝 ${t.query}\n📌 Status: ${t.status}`,
        Markup.inlineKeyboard([
          [Markup.button.callback("💬 Reply", `reply_${t._id}`),
           Markup.button.callback("✅ Close", `close_${t._id}`)]
        ])
      );
    }

    // Pagination buttons
    const buttons = [];
    if (page > 1) buttons.push(Markup.button.callback("⬅ Prev", `page_${status}_${page - 1}`));
    if (page < totalPages) buttons.push(Markup.button.callback("Next ➡", `page_${status}_${page + 1}`));

    if (buttons.length > 0) {
      ctx.reply(`📄 Page ${page}/${totalPages}`, Markup.inlineKeyboard([buttons]));
    }
  }

  // Open tickets
  bot.hears("📂 Open Tickets", async (ctx) => {
    if (!ADMINS.includes(ctx.from.id.toString())) return;
    await sendTickets(ctx, 1, "open");
  });

  // Closed tickets
  bot.hears("✅ Closed Tickets", async (ctx) => {
    if (!ADMINS.includes(ctx.from.id.toString())) return;
    await sendTickets(ctx, 1, "closed");
  });

  // Pagination
  bot.action(/page_(.+)_(\d+)/, async (ctx) => {
    const status = ctx.match[1];
    const page = parseInt(ctx.match[2]);
    await sendTickets(ctx, page, status);
    await ctx.answerCbQuery();
  });

  // Reply to ticket
  bot.action(/reply_(.+)/, async (ctx) => {
    const ticketId = ctx.match[1];
    ctx.session.replyingTo = ticketId;
    await ctx.reply(`✍️ Type your reply for Ticket #${ticketId}`);
    await ctx.answerCbQuery();
  });

  bot.on("text", async (ctx) => {
    if (ctx.session?.replyingTo) {
      const ticketId = ctx.session.replyingTo;
      const ticket = await Ticket.findById(ticketId);

      if (!ticket) return ctx.reply("⚠️ Ticket not found.");

      ticket.replies.push({
        adminId: ctx.from.id,
        message: ctx.message.text
      });
      ticket.status = "answered";
      await ticket.save();

      await ctx.telegram.sendMessage(ticket.staffId, `📩 Reply to your ticket #${ticketId}:\n\n${ctx.message.text}`);
      await ctx.reply(`✅ Reply sent for Ticket #${ticketId}`);

      ctx.session.replyingTo = null;
    }
  });

  // Close ticket
  bot.action(/close_(.+)/, async (ctx) => {
    const ticketId = ctx.match[1];
    await Ticket.findByIdAndUpdate(ticketId, { status: "closed" });
    await ctx.reply(`✅ Ticket #${ticketId} closed.`);
    await ctx.answerCbQuery();
  });
};
