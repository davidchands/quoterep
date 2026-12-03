/** Print the Nebius Token Factory model IDs you can use.  NEBIUS_API_KEY=... npx tsx scripts/list-models.ts */
import OpenAI from "openai";

(async () => {
  const c = new OpenAI({ baseURL: "https://api.tokenfactory.nebius.com/v1/", apiKey: process.env.NEBIUS_API_KEY });
  const ids: string[] = [];
  for await (const m of c.models.list()) ids.push(m.id);
  ids.sort();
  const pick = (re: RegExp) => ids.filter((id) => re.test(id));
  console.log("Nemotron:\n  " + (pick(/nemotron/i).join("\n  ") || "(none)"));
  console.log("Qwen:\n  " + (pick(/qwen/i).join("\n  ") || "(none)"));
  console.log(`\nAll ${ids.length} models:\n  ` + ids.join("\n  "));
})();
