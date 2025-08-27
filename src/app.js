const staffModule = require("./bot/staff");
const adminModule = require("./bot/admin");
const { session } = require("telegraf");

module.exports = (bot) => {
    bot.use(session());
 
  // Load staff features
  staffModule(bot);

  // Load admin features
  adminModule(bot);
};
