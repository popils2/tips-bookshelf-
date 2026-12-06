import { Client } from "@notionhq/client";

const notion = new Client({ auth: process.env.NOTION_TOKEN });

function text(prop) {
  if (!prop) return "";
  if (prop.type === "title" || prop.type === "rich_text") return (prop[prop.type] || []).map(x => x.plain_text).join("");
  if (prop.type === "select") return prop.select?.name || "";
  if (prop.type === "multi_select") return (prop.multi_select || []).map(x => x.name);
  if (prop.type === "checkbox") return !!prop.checkbox;
  return "";
}
function files(prop) {
  if (!prop) return [];
  const list = prop.files || [];
  return list.map(f => ({
    name: f.name || "",
    url: f.file?.url || f.external?.url || ""
  })).filter(f => f.url);
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (!process.env.NOTION_TOKEN || !process.env.NOTION_DATA_SOURCE_ID) {
    return res.status(500).json({ error: "Vercel環境変数 NOTION_TOKEN / NOTION_DATA_SOURCE_ID を設定してください。" });
  }
  try {
    const result = await notion.dataSources.query({
      data_source_id: process.env.NOTION_DATA_SOURCE_ID,
      sorts: [{ property: "作成日時", direction: "descending" }],
      page_size: 100
    });
    const books = result.results.map(page => {
      const p = page.properties || {};
      return {
        id: page.id,
        title: text(p["ﾀｲﾄﾙ"]) || "無題のノート",
        spineImage: files(p["背表紙画像"])[0]?.url || "",
        coverImage: files(p["表紙"])[0]?.url || "",
        color: text(p["背表紙ｶﾗｰ"]) || "Blue",
        genres: text(p["ｼﾞｬﾝﾙ"]),
        tags: text(p["ﾀｸﾞ"]),
        favorite: text(p["お気に入り"]),
        status: text(p["状態"]),
        url: page.url,
        created: page.created_time
      };
    });
    return res.status(200).json({ books, has_more: result.has_more });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Notionからノートを取得できませんでした。トークン、Data Source ID、共有設定を確認してください。" });
  }
}