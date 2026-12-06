const { Client } = require("@notionhq/client");

const notion = new Client({ auth: process.env.NOTION_TOKEN });

function plainText(value) {
  if (!value) return "";
  if (Array.isArray(value)) return value.map(x => x.plain_text || "").join("");
  return "";
}
function getProperty(props, names) {
  for (const name of names) if (props[name]) return props[name];
  return null;
}
function selectName(p) {
  return p?.select?.name || "";
}
function multiNames(p) {
  return (p?.multi_select || []).map(x => x.name);
}
function fileUrl(p) {
  const f = p?.files?.[0];
  return f?.file?.url || f?.external?.url || "";
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.NOTION_TOKEN || !process.env.NOTION_DATA_SOURCE_ID) {
    return res.status(500).json({ error: "Vercelの環境変数 NOTION_TOKEN / NOTION_DATA_SOURCE_ID を設定してください。" });
  }

  try {
    const response = await notion.dataSources.query({
      data_source_id: process.env.NOTION_DATA_SOURCE_ID,
      page_size: 100
    });

    const books = response.results.map(page => {
      const p = page.properties || {};
      const titleProp = getProperty(p, ["ﾀｲﾄﾙ", "タイトル", "Name", "名前"]);
      const title = plainText(titleProp?.title) || "無題のノート";
      const coverProp = getProperty(p, ["表紙"]);
      const color = selectName(getProperty(p, ["背表紙ｶﾗｰ", "背表紙カラー"])) || "Blue";
      const genre = multiNames(getProperty(p, ["ｼﾞｬﾝﾙ", "ジャンル"]));
      const tags = multiNames(getProperty(p, ["ﾀｸﾞ", "タグ"]));
      const favorite = !!getProperty(p, ["お気に入り"])?.checkbox;
      const status = selectName(getProperty(p, ["状態"]));
      const cover = fileUrl(coverProp) || page.cover?.external?.url || page.cover?.file?.url || "";
      return {
        id: page.id, title, color, genre, tags, favorite, status, cover,
        url: page.url,
        edited: page.last_edited_time
      };
    });

    res.status(200).json({ books });
  } catch (error) {
    console.error("Notion API error:", error);
    res.status(500).json({ error: "Notion APIからデータを取得できませんでした。トークン、共有設定、データソースIDを確認してください。" });
  }
};
