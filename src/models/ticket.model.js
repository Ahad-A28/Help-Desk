const mongoose = require("mongoose");

const replySchema = new mongoose.Schema({
  adminId: String,
  message: String,
  time: { type: Date, default: Date.now }
});

const ticketSchema = new mongoose.Schema({
  staffId: String,
  query: String,
  status: { type: String, default: "open" }, // open, answered, closed
  replies: [replySchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Ticket", ticketSchema);
