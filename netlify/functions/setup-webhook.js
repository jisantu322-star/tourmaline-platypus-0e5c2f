
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: "Method Not Allowed"
    };
  }

  const setupKey = process.env.TELEGRAM_WEBHOOK_SECRET;
  const suppliedKey = event.headers["x-setup-key"];

  if (!setupKey || suppliedKey !== setupKey) {
    return {
      statusCode: 401,
      body: "Unauthorized"
    };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (!botToken || !secret) {
    return {
      statusCode: 500,
      body: "Missing environment variables"
    };
  }

  const webhookUrl =
    "https://tourmaline-platypus-0e5c2f.netlify.app/.netlify/functions/telegram-webhook";

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/setWebhook`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          url: webhookUrl,
          secret_token: secret,
          allowed_updates: ["chat_member"]
        })
      }
    );

    const result = await response.json();

    return {
      statusCode: response.ok && result.ok ? 200 : 502,
      body: JSON.stringify(result)
    };

  } catch (error) {
    return {
      statusCode: 500,
      body: "Webhook setup failed"
    };
  }
};

