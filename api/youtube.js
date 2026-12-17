/* Vercel serverless function: returns the latest videos of a YouTube channel as JSON (browsers can't read the channel feed directly). */
module.exports = async function (req, res) {
  var id = String((req.query && req.query.channel) || "").replace(/[^\w-]/g, "");
  if (!id) { res.status(400).json({ error: "channel is required" }); return; }
  try {
    var r = await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + id);
    if (!r.ok) throw new Error("feed " + r.status);
    var xml = await r.text();
    var dec = function (s) { return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'"); };
    var videos = (xml.match(/<entry>[\s\S]*?<\/entry>/g) || []).slice(0, 12).map(function (e) {
      var g = function (re) { var m = e.match(re); return m ? dec(m[1]) : ""; };
      return { id: g(/<yt:videoId>([^<]+)<\/yt:videoId>/), title: g(/<title>([^<]*)<\/title>/), published: g(/<published>([^<]+)<\/published>/) };
    }).filter(function (v) { return v.id; });
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({ videos: videos });
  } catch (e) {
    res.status(502).json({ error: "could not read the channel feed" });
  }
};
