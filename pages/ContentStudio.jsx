import { useState, useEffect } from "react";
import Layout from "./Layout";
import { Content, Ebook, Product } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import {
  Share2, Sparkles, Loader2, Plus, Zap, Copy, Check,
  Instagram, Twitter, Facebook, MessageCircle, Mail,
  Video, Image, FileText, Hash, Target, Trash2,
  Filter, RefreshCw, ChevronDown, Star, Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: "📸", color: "from-pink-500 to-rose-600", types: ["reel", "carousel", "story", "caption"] },
  { id: "tiktok", label: "TikTok", icon: "🎵", color: "from-gray-800 to-black", types: ["script", "hook", "cta"] },
  { id: "snapchat", label: "Snapchat", icon: "👻", color: "from-yellow-400 to-yellow-500", types: ["story", "script"] },
  { id: "x", label: "X / Twitter", icon: "𝕏", color: "from-gray-700 to-gray-900", types: ["thread", "post", "hook"] },
  { id: "facebook", label: "Facebook", icon: "📘", color: "from-blue-600 to-blue-700", types: ["post", "script"] },
  { id: "email", label: "Email", icon: "📧", color: "from-green-600 to-emerald-700", types: ["email"] },
];

const CONTENT_TYPES = [
  { id: "reel", label: "Reel Script" }, { id: "carousel", label: "Carousel" },
  { id: "story", label: "Story" }, { id: "caption", label: "Caption" },
  { id: "thread", label: "Thread" }, { id: "post", label: "Post" },
  { id: "email", label: "Email" }, { id: "script", label: "Video Script" },
  { id: "hook", label: "Hook" }, { id: "dm_script", label: "DM Script" },
];

export default function ContentStudioPage() {
  const [contents, setContents] = useState([]);
  const [ebooks, setEbooks] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genMode, setGenMode] = useState("single"); // single | bulk | repurpose
  const [copied, setCopied] = useState(null);
  const [filterPlatform, setFilterPlatform] = useState("all");
  const [selectedContent, setSelectedContent] = useState(null);

  const [form, setForm] = useState({
    platform: "instagram", content_type: "reel", topic: "",
    product_id: "", ebook_id: "", count: 10
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [contentData, ebookData, productData] = await Promise.all([
        Content.list("-created_date"),
        Ebook.list(),
        Product.list(),
      ]);
      setContents(contentData);
      setEbooks(ebookData);
      setProducts(productData);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const generateContent = async () => {
    if (!form.topic && !form.ebook_id && !form.product_id) return;
    setGenerating(true);
    try {
      const selectedEbook = ebooks.find(e => e.id === form.ebook_id);
      const selectedProduct = products.find(p => p.id === form.product_id);
      const context = selectedEbook 
        ? `Ebook: "${selectedEbook.title}" - ${selectedEbook.sales_description}` 
        : selectedProduct 
        ? `Product: "${selectedProduct.title}" - ${selectedProduct.description}`
        : `Topic: ${form.topic}`;

      const count = genMode === "bulk" ? form.count : 1;
      const generated = [];

      const platformGuide = {
        instagram: "Make it visually descriptive, use emojis, 3-5 sentences for captions",
        tiktok: "Fast-paced, trending sounds references, hook in first 2 seconds, max 60 seconds",
        snapchat: "Short, casual, fun, max 10 seconds per snap",
        x: "Punchy, opinionated, threads should be 5-10 tweets with numbered format",
        facebook: "Conversational, longer, encourages comments and sharing",
        email: "Subject line + preview + body with clear CTA"
      };

      for (let i = 0; i < Math.min(count, 10); i++) {
        const prompt = `You are a viral social media content expert. Create ${form.platform === "x" && form.content_type === "thread" ? "a Twitter/X thread" : `a ${form.content_type}`} for ${form.platform}.

${context}
Platform: ${form.platform}
Content Type: ${form.content_type}
Platform Guidelines: ${platformGuide[form.platform] || "Engaging, scroll-stopping content"}
${count > 1 ? `Variation #${i + 1} of ${count} - make each unique` : ""}

Generate high-converting, viral content. Include:
1. Main content body
2. 3 different hook variations
3. A strong CTA
${form.platform === "instagram" || form.platform === "tiktok" ? "4. 10-15 relevant hashtags" : ""}

Return ONLY valid JSON:
{
  "title": "brief descriptive title",
  "content": "full content body",
  "hooks": ["hook 1", "hook 2", "hook 3"],
  "cta": "call to action text",
  "hashtags": ["hashtag1", "hashtag2", ...]
}`;

        const result = await InvokeLLM({
          prompt,
          response_json_schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              content: { type: "string" },
              hooks: { type: "array", items: { type: "string" } },
              cta: { type: "string" },
              hashtags: { type: "array", items: { type: "string" } }
            }
          }
        });

        const saved = await Content.create({
          ...result,
          platform: form.platform,
          content_type: form.content_type,
          product_id: form.product_id || null,
          ebook_id: form.ebook_id || null,
          status: "draft",
          ai_generated: true
        });
        generated.push(saved);
      }

      setContents(prev => [...generated, ...prev]);
      setSelectedContent(generated[0]);
    } catch (e) { console.error(e); }
    finally { setGenerating(false); }
  };

  const repurposeEbook = async (ebookId) => {
    const ebook = ebooks.find(e => e.id === ebookId);
    if (!ebook) return;
    setGenerating(true);
    try {
      const platforms = ["instagram", "tiktok", "x", "facebook", "email"];
      const types = ["reel", "script", "thread", "post", "email"];
      const generated = [];

      for (let i = 0; i < platforms.length; i++) {
        const result = await InvokeLLM({
          prompt: `Convert this ebook into ${types[i]} content for ${platforms[i]}.

Ebook: "${ebook.title}"
Summary: ${ebook.sales_description}
Key chapters: ${ebook.table_of_contents?.slice(0, 3).join(", ")}

Create engaging ${platforms[i]} ${types[i]} that promotes the ebook.
Return JSON: { "title": "...", "content": "...", "hooks": ["..."], "cta": "...", "hashtags": ["..."] }`,
          response_json_schema: {
            type: "object",
            properties: {
              title: { type: "string" }, content: { type: "string" },
              hooks: { type: "array", items: { type: "string" } },
              cta: { type: "string" }, hashtags: { type: "array", items: { type: "string" } }
            }
          }
        });

        const saved = await Content.create({
          ...result, platform: platforms[i], content_type: types[i],
          ebook_id: ebookId, status: "draft", ai_generated: true,
          repurposed_from: ebook.title
        });
        generated.push(saved);
      }
      setContents(prev => [...generated, ...prev]);
    } catch (e) { console.error(e); }
    finally { setGenerating(false); }
  };

  const copyContent = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const filtered = filterPlatform === "all" ? contents : contents.filter(c => c.platform === filterPlatform);

  const getPlatformBadge = (platform) => {
    const p = PLATFORMS.find(p => p.id === platform);
    return p ? `${p.icon} ${p.label}` : platform;
  };

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black mb-1">Content Studio</h1>
            <p className="text-gray-400">Generate viral content for every platform with AI</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-white/10 text-gray-300 hover:bg-white/5" onClick={() => setGenMode(m => m === "repurpose" ? "single" : "repurpose")}>
              <RefreshCw className="w-4 h-4 mr-2" /> Repurpose Ebook
            </Button>
            <Button className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 border-0" onClick={() => setGenMode(m => m === "bulk" ? "single" : "bulk")}>
              <Zap className="w-4 h-4 mr-2" /> {genMode === "bulk" ? "Single Mode" : "Bulk Generate"}
            </Button>
          </div>
        </div>

        {/* Generator Panel */}
        <div className="bg-white/3 rounded-2xl p-6 border border-pink-500/20 mb-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Platform */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Platform</label>
              <div className="grid grid-cols-3 gap-1.5">
                {PLATFORMS.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setForm(f => ({ ...f, platform: p.id }))}
                    className={`text-xs py-1.5 rounded-lg border transition-all ${form.platform === p.id ? "border-pink-500/50 bg-pink-500/10 text-pink-300" : "border-white/5 bg-white/3 text-gray-400 hover:text-gray-200"}`}
                  >
                    {p.icon}
                  </button>
                ))}
              </div>
            </div>
            {/* Content Type */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Content Type</label>
              <select
                value={form.content_type}
                onChange={e => setForm(f => ({ ...f, content_type: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:border-pink-500 outline-none"
              >
                {CONTENT_TYPES.map(t => <option key={t.id} value={t.id} className="bg-gray-900">{t.label}</option>)}
              </select>
            </div>
            {/* Topic or Ebook */}
            <div>
              <label className="text-xs text-gray-400 mb-2 block">Topic / Ebook</label>
              {genMode === "repurpose" ? (
                <select
                  value={form.ebook_id}
                  onChange={e => setForm(f => ({ ...f, ebook_id: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:border-pink-500 outline-none"
                >
                  <option value="" className="bg-gray-900">Select ebook...</option>
                  {ebooks.map(e => <option key={e.id} value={e.id} className="bg-gray-900">{e.title}</option>)}
                </select>
              ) : (
                <Input
                  placeholder="Topic or product name"
                  value={form.topic}
                  onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-pink-500"
                />
              )}
            </div>
            {/* Count or CTA */}
            <div>
              {genMode === "bulk" ? (
                <>
                  <label className="text-xs text-gray-400 mb-2 block">Generate Count: {form.count}</label>
                  <input type="range" min="1" max="10" value={form.count}
                    onChange={e => setForm(f => ({ ...f, count: parseInt(e.target.value) }))}
                    className="w-full accent-pink-500 mt-2"
                  />
                </>
              ) : (
                <div className="flex items-end h-full pb-0.5">
                  <Button
                    onClick={genMode === "repurpose" ? () => repurposeEbook(form.ebook_id) : generateContent}
                    disabled={generating || (!form.topic && !form.ebook_id)}
                    className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 border-0"
                  >
                    {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-1" />}
                    Generate
                  </Button>
                </div>
              )}
            </div>
          </div>
          {genMode === "bulk" && (
            <Button
              onClick={generateContent}
              disabled={generating || !form.topic}
              className="bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 border-0"
            >
              {generating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating {form.count} pieces...</> : <><Zap className="w-4 h-4 mr-2" /> Generate {form.count} Pieces</>}
            </Button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          <button onClick={() => setFilterPlatform("all")} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filterPlatform === "all" ? "bg-pink-500/20 text-pink-300 border border-pink-500/30" : "text-gray-400 hover:text-gray-200"}`}>
            All ({contents.length})
          </button>
          {PLATFORMS.map(p => (
            <button key={p.id} onClick={() => setFilterPlatform(p.id)} className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filterPlatform === p.id ? "bg-pink-500/20 text-pink-300 border border-pink-500/30" : "text-gray-400 hover:text-gray-200"}`}>
              {p.icon} {p.label} ({contents.filter(c => c.platform === p.id).length})
            </button>
          ))}
        </div>

        {/* Content Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-pink-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white/2 rounded-2xl border border-white/5">
            <Share2 className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="font-bold text-gray-300 mb-2">No content yet</h3>
            <p className="text-gray-500">Generate your first piece of content above</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((c, i) => (
              <div key={i} className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-pink-500/20 transition-all group">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{PLATFORMS.find(p => p.id === c.platform)?.icon || "📄"}</span>
                    <div>
                      <Badge className="text-xs bg-pink-500/10 text-pink-300 border-pink-500/20">{c.content_type}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => copyContent(c.id, c.content)} className="text-gray-500 hover:text-white p-1">
                      {copied === c.id ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button onClick={() => Content.delete(c.id).then(() => setContents(prev => prev.filter(x => x.id !== c.id)))} className="text-gray-500 hover:text-red-400 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="font-semibold text-sm mb-2 line-clamp-1">{c.title}</h3>
                <p className="text-xs text-gray-400 line-clamp-4 leading-relaxed mb-3">{c.content}</p>
                {c.hooks?.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">Hook:</p>
                    <p className="text-xs text-purple-300 italic">"{c.hooks[0]}"</p>
                  </div>
                )}
                {c.hashtags?.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {c.hashtags.slice(0, 4).map((h, j) => (
                      <span key={j} className="text-xs text-blue-400">#{h.replace("#","")}</span>
                    ))}
                    {c.hashtags.length > 4 && <span className="text-xs text-gray-600">+{c.hashtags.length - 4}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
