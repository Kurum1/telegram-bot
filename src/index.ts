/**
 * Telegram Bot - Cloudflare Worker
 * 推送消息到 Telegram Bot
 */

interface Env {
  ENV_BOT_SECRET?: string;
  ENV_BOT_TOKEN?: string;
  ENV_CHAT_ID?: string;
}

const API_BASE = "https://api.telegram.org";

async function sendMessage(token: string, chatId: string, text: string): Promise<Response> {
  const url = `${API_BASE}/bot${token}/sendMessage`;
  const body = JSON.stringify({
    chat_id: chatId,
    text,
    parse_mode: "HTML",
  });

  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!env.ENV_BOT_TOKEN) {
      return new Response(JSON.stringify({ error: "ENV_BOT_TOKEN not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!env.ENV_CHAT_ID) {
      return new Response(JSON.stringify({ error: "ENV_CHAT_ID not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    try {
      const { message } = await request.json() as { message: string };
      const res = await sendMessage(env.ENV_BOT_TOKEN, env.ENV_CHAT_ID, message);

      if (!res.ok) {
        const error = await res.text();
        return new Response(JSON.stringify({ error }), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch {
      return new Response(JSON.stringify({ error: "Invalid JSON body" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
  },
} satisfies ExportedHandler<Env>;
