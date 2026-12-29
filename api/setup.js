import { chatId, esc, siteUrl, tg, token, webhookSecret } from "../lib/telegram.js";

// Opened once in a browser after BOT_TOKEN is saved: connects the bot to this site. Safe to open again.
export default async function handler(req, res) {
  let title, text;
  if (!token()) {
    title = "BOT_TOKEN topilmadi";
    text = "Vercel'da Settings → Environment Variables bo'limiga BOT_TOKEN qo'shing, keyin Redeploy qiling.";
  } else {
    try {
      const url = siteUrl(req);
      await tg("setWebhook", { url: `${url}/api/telegram`, secret_token: webhookSecret(), allowed_updates: ["message", "callback_query"] });
      await tg("setMyCommands", { commands: [{ command: "start", description: "Menyuni ochish" }] });
      await tg("setChatMenuButton", { menu_button: { type: "web_app", text: "Menyu", web_app: { url } } });
      const me = await tg("getMe", {});
      title = "Bot ulandi";
      text = chatId()
        ? `Hammasi tayyor. Zakazlar @${me.username} orqali keladi.`
        : `Endi @${me.username} botini zakazlar guruhiga qo'shing va guruhda /id deb yozing. Kelgan raqamni Vercel'ga CHAT_ID deb saqlab, Redeploy qiling.`;
    } catch (e) {
      console.error(e.message);
      title = "Bot ulanmadi";
      text = "BOT_TOKEN to'g'ri ko'chirilganini tekshiring. Telegram javobi: " + e.message;
    }
  }
  res.setHeader("content-type", "text/html; charset=utf-8");
  res.status(200).send(`<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(title)}</title><body style="font:18px/1.5 system-ui;max-width:32em;margin:15vh auto;padding:0 24px;background:#f5f1ea;color:#231815">
<h1 style="color:#b3161b">${esc(title)}</h1><p>${esc(text)}</p></body></html>`);
}
