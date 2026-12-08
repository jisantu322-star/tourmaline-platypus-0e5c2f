
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const received =
    event.headers["x-telegram-bot-api-secret-token"];

  if (!secret || received !== secret) {
    return { statusCode: 401, body: "Unauthorized" };
  }

  try {
    const update = JSON.parse(event.body || "{}");
    const member = update.chat_member;

    if (!member) {
      return { statusCode: 200, body: "Ignored" };
    }

    const chat = member.chat;
    const oldStatus = member.old_chat_member?.status;
    const newStatus = member.new_chat_member?.status;

    const joined =
      ["left", "kicked"].includes(oldStatus) &&
      ["member", "administrator", "creator"].includes(newStatus);

    if (
      chat.username !== "earniing_tipp" ||
      !joined
    ) {
      return { statusCode: 200, body: "Not a new join" };
    }

    const token = process.env.META_CAPI_TOKEN;
    const pixelId = "1805626994898790";

    if (!token) {
      throw new Error("Missing META_CAPI_TOKEN");
    }

    const response = await fetch(
      `https://graph.facebook.com/v25.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          data: [{
            event_name: "TelegramJoin",
            event_time: Math.floor(Date.now() / 1000),
            event_id: `telegram_${update.update_id}`,
            action_source: "other",
            user_data: {
              external_id: [
                String(member.new_chat_member.user.id)
              ]
            },
            custom_data: {
              channel: chat.username
            }
          }]
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("Meta API error:", result);
      return { statusCode: 502, body: "Meta API error" };
    }

    console.log("Meta event sent:", result);

    return { statusCode: 200, body: "Join event sent" };

  } catch (error) {
    console.error("Webhook error:", error);
    return { statusCode: 500, body: "Server error" };
  }
};
