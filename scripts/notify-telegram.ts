/**
 * Notifica Telegram al passaggio di un articolo a `published`.
 *
 * Idempotenza STATELESS via git history: per ogni file post modificato nel push,
 * confronta lo `status` corrente con quello della versione precedente
 * (`git show HEAD~1:<file>`). Invia SOLO sulla transizione non-published -> published
 * con `autoPublish: true`. Conseguenza: published -> published (post modificato)
 * NON reinvia. Nessun database, nessun cron, nessun loop di commit.
 *
 * Eseguito da .github/workflows/telegram-notify.yml (richiede fetch-depth: 2).
 */
import { execSync } from "node:child_process";

const POSTS_PREFIX = "content/posts/";

type PostFrontmatter = {
  status?: string;
  title?: string;
  excerpt?: string;
  telegram?: { autoPublish?: boolean; customMessage?: string };
};

function sh(cmd: string): string {
  try {
    return execSync(cmd, { encoding: "utf8" });
  } catch {
    return "";
  }
}

function changedPostFiles(): string[] {
  return sh("git diff --name-only HEAD~1 HEAD")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith(POSTS_PREFIX) && l.endsWith(".mdx"));
}

// Parser minimale del frontmatter YAML (status/title/excerpt/telegram). Stub.
function parseFrontmatter(content: string): PostFrontmatter {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const yaml = match[1];
  const get = (key: string): string | undefined => {
    const m = yaml.match(new RegExp(`^${key}:\\s*(.*)$`, "m"));
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : undefined;
  };
  const customMessage = get("customMessage");
  return {
    status: get("status"),
    title: get("title"),
    excerpt: get("excerpt"),
    telegram: {
      autoPublish: /autoPublish:\s*true/.test(yaml),
      customMessage: customMessage && customMessage.length > 0 ? customMessage : undefined,
    },
  };
}

async function generateSummary(fm: PostFrontmatter, body: string): Promise<string> {
  if (fm.telegram?.customMessage) return fm.telegram.customMessage;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY mancante");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5",
      max_tokens: 256,
      messages: [
        {
          role: "user",
          content:
            "Scrivi un riassunto empatico e narrativo di massimo 3 righe per questo " +
            `articolo sul tango.\n\nTitolo: ${fm.title ?? ""}\nEstratto: ${fm.excerpt ?? ""}\n\n${body}`,
        },
      ],
    }),
  });
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = (data.content ?? []).map((b) => b.text ?? "").join("").trim();
  return text.length > 0 ? text : (fm.title ?? "Nuovo articolo");
}

async function sendTelegram(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHANNEL_ID;
  if (!token || !chatId) {
    throw new Error("TELEGRAM_BOT_TOKEN / TELEGRAM_CHANNEL_ID mancanti");
  }
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
}

async function main(): Promise<void> {
  for (const file of changedPostFiles()) {
    const current = sh(`git show HEAD:${file}`);
    const previous = sh(`git show HEAD~1:${file}`);
    const currentFm = parseFrontmatter(current);
    const previousFm = parseFrontmatter(previous);

    const becamePublished =
      currentFm.status === "published" && previousFm.status !== "published";

    if (becamePublished && currentFm.telegram?.autoPublish) {
      const text = await generateSummary(currentFm, current);
      await sendTelegram(text);
      console.log(`Notificato su Telegram: ${file}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
