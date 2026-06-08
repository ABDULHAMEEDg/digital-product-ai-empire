import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import { Ebook, Product, Content } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { 
  BookOpen, Sparkles, Loader2, Plus, ChevronDown, ChevronUp,
  Download, Share2, Trash2, Eye, Zap, CheckCircle,
  FileText, List, AlignLeft, Star, ArrowRight,
  PenTool, RefreshCw, Copy, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function EbookGeneratorPage() {
  const navigate = useNavigate();
  const [ebooks, setEbooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState("");
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("list"); // list | new | detail
  const [expandedChapter, setExpandedChapter] = useState(null);
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    title: "", niche: "", target_audience: "", writing_style: "Professional yet conversational",
    chapter_count: 7
  });

  useEffect(() => { loadEbooks(); }, []);

  const loadEbooks = async () => {
    setLoading(true);
    try {
      const data = await Ebook.list("-created_date");
      setEbooks(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const generateEbook = async () => {
    if (!form.title || !form.niche) return;
    setGenerating(true);

    try {
      // Step 1: Create record
      setGenStep("Creating ebook outline...");
      const record = await Ebook.create({
        title: form.title, niche: form.niche,
        target_audience: form.target_audience,
        writing_style: form.writing_style,
        status: "in_progress"
      });

      // Step 2: Generate outline + intro + conclusion
      setGenStep("Generating table of contents & introduction...");
      const outlineResult = await InvokeLLM({
        prompt: `You are an expert ebook author. Create a complete, professional ebook structure.

Ebook Title: "${form.title}"
Niche: ${form.niche}
Target Audience: ${form.target_audience || "general audience"}
Number of Chapters: ${form.chapter_count}
Writing Style: ${form.writing_style}

Generate:
1. A compelling subtitle
2. Table of contents (chapter titles as array)
3. A gripping introduction (400-500 words)
4. A powerful conclusion (300-400 words)
5. A cover design brief
6. A sales description (150 words, persuasive)

Return ONLY valid JSON:
{
  "subtitle": "...",
  "table_of_contents": ["Chapter 1: ...", ...],
  "introduction": "full introduction text",
  "conclusion": "full conclusion text",
  "cover_design_brief": "detailed cover design description",
  "sales_description": "persuasive sales copy"
}`,
        response_json_schema: {
          type: "object",
          properties: {
            subtitle: { type: "string" },
            table_of_contents: { type: "array", items: { type: "string" } },
            introduction: { type: "string" },
            conclusion: { type: "string" },
            cover_design_brief: { type: "string" },
            sales_description: { type: "string" }
          }
        }
      });

      // Step 3: Generate all chapters
      setGenStep("Writing chapters with AI...");
      const chapters = [];
      for (let i = 0; i < outlineResult.table_of_contents.length; i++) {
        const chapterTitle = outlineResult.table_of_contents[i];
        setGenStep(`Writing Chapter ${i + 1}: ${chapterTitle.split(":")[1]?.trim() || chapterTitle}...`);
        
        const chapterResult = await InvokeLLM({
          prompt: `Write a full, detailed chapter for an ebook.

Ebook: "${form.title}"
Chapter: "${chapterTitle}"
Target Audience: ${form.target_audience || "general audience"}
Writing Style: ${form.writing_style}

Write a COMPLETE, DETAILED chapter with:
- 600-900 words of rich content
- Practical tips, actionable advice, real examples
- Subheadings for scannability
- Engaging, conversational tone
- Ends with a summary or key takeaways

Return ONLY the chapter content as plain text (no JSON, no markdown headers).`,
        });

        chapters.push({
          chapter_number: i + 1,
          title: chapterTitle,
          content: chapterResult,
          word_count: chapterResult.split(" ").length
        });
      }

      // Step 4: Save everything
      setGenStep("Finalizing your ebook...");
      const totalWords = chapters.reduce((sum, c) => sum + c.word_count, 0);
      const updated = await Ebook.update(record.id, {
        ...outlineResult,
        chapters,
        total_word_count: totalWords,
        page_count: Math.ceil(totalWords / 250),
        status: "completed"
      });

      // Create associated product
      await Product.create({
        title: form.title,
        type: "ebook",
        niche: form.niche,
        description: outlineResult.sales_description,
        status: "draft",
        cover_url: null
      });

      setEbooks(prev => [updated, ...prev]);
      setSelected(updated);
      setView("detail");
      setForm({ title: "", niche: "", target_audience: "", writing_style: "Professional yet conversational", chapter_count: 7 });
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
      setGenStep("");
    }
  };

  const repurposeToContent = async (ebook) => {
    navigate("/content-studio");
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black mb-1">Ebook Generator</h1>
            <p className="text-gray-400">Create full ebooks with AI — title, chapters, cover brief & sales copy</p>
          </div>
          <Button
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-0"
            onClick={() => setView(view === "new" ? "list" : "new")}
          >
            <Plus className="w-4 h-4 mr-2" /> Create Ebook
          </Button>
        </div>

        {/* New Ebook Form */}
        {view === "new" && (
          <div className="bg-white/3 rounded-2xl p-8 border border-blue-500/30 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg">AI Ebook Generator</h2>
                <p className="text-sm text-gray-400">One click creates a full ebook with all chapters</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Ebook Title *</label>
                <Input
                  placeholder="e.g. The Ultimate Guide to Financial Freedom"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Niche / Topic *</label>
                <Input
                  placeholder="e.g. Personal Finance, AI Tools, Fitness"
                  value={form.niche}
                  onChange={e => setForm(f => ({ ...f, niche: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Target Audience</label>
                <Input
                  placeholder="e.g. Millennials struggling with debt, beginners"
                  value={form.target_audience}
                  onChange={e => setForm(f => ({ ...f, target_audience: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Writing Style</label>
                <Input
                  placeholder="Professional yet conversational"
                  value={form.writing_style}
                  onChange={e => setForm(f => ({ ...f, writing_style: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500"
                />
              </div>
            </div>
            <div className="mb-6">
              <label className="text-sm text-gray-400 mb-2 block">Number of Chapters: {form.chapter_count}</label>
              <input
                type="range" min="5" max="15" value={form.chapter_count}
                onChange={e => setForm(f => ({ ...f, chapter_count: parseInt(e.target.value) }))}
                className="w-full accent-blue-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1"><span>5</span><span>15</span></div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={generateEbook}
                disabled={!form.title || !form.niche || generating}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 border-0 flex-1 md:flex-none"
              >
                {generating ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {genStep || "Generating..."}</>
                ) : (
                  <><Sparkles className="w-4 h-4 mr-2" /> Generate Full Ebook</>
                )}
              </Button>
              <Button variant="ghost" className="text-gray-400" onClick={() => setView("list")}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Detail View */}
        {view === "detail" && selected && (
          <div>
            <Button variant="ghost" className="text-gray-400 mb-4" onClick={() => setView("list")}>← Back</Button>
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Left: Meta */}
              <div className="space-y-4">
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <div className="w-full aspect-[3/4] bg-gradient-to-br from-blue-900/50 to-purple-900/50 rounded-xl border border-blue-500/20 flex flex-col items-center justify-center mb-4 p-4 text-center">
                    <BookOpen className="w-10 h-10 text-blue-400 mb-3" />
                    <h3 className="font-black text-lg leading-tight mb-1">{selected.title}</h3>
                    <p className="text-xs text-gray-400">{selected.subtitle}</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-400">Chapters</span><span className="font-semibold">{selected.chapters?.length || 0}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Word Count</span><span className="font-semibold">{(selected.total_word_count || 0).toLocaleString()}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Est. Pages</span><span className="font-semibold">{selected.page_count || 0}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Status</span><Badge className="bg-green-500/10 text-green-400 border-green-500/20 text-xs">{selected.status}</Badge></div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Button className="w-full bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30" onClick={() => repurposeToContent(selected)}>
                    <Share2 className="w-4 h-4 mr-2" /> Generate Social Content
                  </Button>
                  <Button className="w-full bg-orange-600/20 text-orange-300 border border-orange-500/30 hover:bg-orange-600/30" onClick={() => navigate("/funnel-builder")}>
                    <Target className="w-4 h-4 mr-2" /> Build Sales Funnel
                  </Button>
                </div>
              </div>

              {/* Right: Content */}
              <div className="lg:col-span-2 space-y-4">
                {/* Sales Description */}
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold flex items-center gap-2"><Star className="w-4 h-4 text-yellow-400" /> Sales Description</h3>
                    <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white" onClick={() => copyToClipboard(selected.sales_description)}>
                      {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed">{selected.sales_description}</p>
                </div>

                {/* Introduction */}
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <h3 className="font-bold mb-3 flex items-center gap-2"><AlignLeft className="w-4 h-4 text-purple-400" /> Introduction</h3>
                  <p className="text-sm text-gray-300 leading-relaxed line-clamp-4">{selected.introduction}</p>
                </div>

                {/* Chapters */}
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <h3 className="font-bold mb-4 flex items-center gap-2"><List className="w-4 h-4 text-blue-400" /> Chapters ({selected.chapters?.length || 0})</h3>
                  <div className="space-y-3">
                    {(selected.chapters || []).map((c, i) => (
                      <div key={i} className="border border-white/8 rounded-xl overflow-hidden">
                        <button
                          className="w-full flex items-center gap-3 p-4 hover:bg-white/3 transition-colors text-left"
                          onClick={() => setExpandedChapter(expandedChapter === i ? null : i)}
                        >
                          <span className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-black flex items-center justify-center flex-shrink-0">{i + 1}</span>
                          <span className="flex-1 text-sm font-semibold">{c.title}</span>
                          <span className="text-xs text-gray-500">{c.word_count} words</span>
                          {expandedChapter === i ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                        </button>
                        {expandedChapter === i && (
                          <div className="px-4 pb-4 border-t border-white/5">
                            <p className="text-sm text-gray-300 leading-relaxed mt-3 whitespace-pre-line">{c.content}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cover Brief */}
                {selected.cover_design_brief && (
                  <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                    <h3 className="font-bold mb-3 flex items-center gap-2"><PenTool className="w-4 h-4 text-pink-400" /> Cover Design Brief</h3>
                    <p className="text-sm text-gray-300 leading-relaxed">{selected.cover_design_brief}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* List */}
        {view === "list" && (
          <div>
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
              </div>
            ) : ebooks.length === 0 ? (
              <div className="text-center py-20 bg-white/2 rounded-2xl border border-white/5">
                <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <h3 className="font-bold text-gray-300 mb-2">No ebooks yet</h3>
                <p className="text-gray-500 mb-6">Generate your first ebook with one click</p>
                <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 border-0" onClick={() => setView("new")}>
                  <Plus className="w-4 h-4 mr-2" /> Create Your First Ebook
                </Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ebooks.map((e, i) => (
                  <div key={i} className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-blue-500/30 transition-all cursor-pointer group" onClick={() => { setSelected(e); setView("detail"); }}>
                    <div className="w-full aspect-[4/3] bg-gradient-to-br from-blue-900/40 to-purple-900/30 rounded-xl flex items-center justify-center mb-4 border border-blue-500/10">
                      <BookOpen className="w-8 h-8 text-blue-400" />
                    </div>
                    <h3 className="font-bold text-sm mb-1 line-clamp-2">{e.title}</h3>
                    <p className="text-xs text-gray-500 mb-3">{e.niche} • {e.chapters?.length || 0} chapters</p>
                    <div className="flex items-center justify-between">
                      <Badge className={`text-xs ${e.status === "completed" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"}`}>
                        {e.status}
                      </Badge>
                      <span className="text-xs text-gray-500">{(e.total_word_count || 0).toLocaleString()} words</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
