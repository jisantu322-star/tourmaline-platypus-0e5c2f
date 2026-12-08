
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: "Method Not Allowed"
    };
  }

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const receivedSecret =
    event.headers["x-telegram-bot-api-secret-token"] ||
    event.headers["X-Telegram-Bot-Api-Secret-Token"];

  if (!secret || receivedSecret !== secret) {
    return {
      statusCode: 401,
      body: "Unauthorized"
    };
  }

  try {
    const update = JSON.parse(event.body || "{}");
    const memberUpdate = update.chat_member;

    if (memberUpdate) {
      const chat = memberUpdate.chat;
      const oldStatus = memberUpdate.old_chat_member?.status;
      const newStatus = memberUpdate.new_chat_member?.status;

      if (
        chat.username === "earniing_tipp" &&
        oldStatus !== "member" &&
        newStatus === "member"
      ) {
        console.log("Telegram member joined:", {
          userId: memberUpdate.new_chat_member?.user?.id,
          updateId: update.update_id
        });
      }
    }

    return {
      statusCode: 200,
      body: "OK"
    };
  } catch (error) {
    console.error("Webhook error:", error);
    return {
      statusCode: 400,
      body: "Invalid update"
    };
  }
};
