import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import { Product, MarketResearch } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import {
  Package, Plus, Sparkles, Loader2, Edit, Trash2,
  BookOpen, FileText, Layers, Grid, Wrench,
  DollarSign, BarChart3, ArrowRight, CheckCircle,
  Star, Tag, Eye, Share2, Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const PRODUCT_TYPES = [
  { id: "ebook", label: "Ebook", icon: BookOpen, color: "from-blue-500 to-cyan-600" },
  { id: "guide", label: "Guide", icon: FileText, color: "from-purple-500 to-violet-600" },
  { id: "course", label: "Course", icon: Layers, color: "from-green-500 to-emerald-600" },
  { id: "prompt_pack", label: "Prompt Pack", icon: Sparkles, color: "from-yellow-500 to-amber-600" },
  { id: "notion_template", label: "Notion Template", icon: Grid, color: "from-pink-500 to-rose-600" },
  { id: "canva_template", label: "Canva Template", icon: Star, color: "from-orange-500 to-red-600" },
  { id: "digital_toolkit", label: "Digital Toolkit", icon: Wrench, color: "from-indigo-500 to-blue-600" },
];

export default function ProductBuilderPage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [researches, setResearches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [view, setView] = useState("list");
  const [editingProduct, setEditingProduct] = useState(null);

  const [form, setForm] = useState({
    title: "", type: "ebook", niche: "", description: "",
    price: 27, market_research_id: "", tags: ""
  });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [p, r] = await Promise.all([Product.list("-created_date"), MarketResearch.filter({ status: "completed" })]);
      setProducts(p); setResearches(r);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const generateWithAI = async () => {
    if (!form.niche) return;
    setGenerating(true);
    try {
      const result = await InvokeLLM({
        prompt: `Create a compelling digital product listing for:
Type: ${form.type}
Niche: ${form.niche}
${form.title ? `Working title: ${form.title}` : ""}

Generate:
1. A compelling product title (if not provided)
2. A persuasive product description (150 words, highlights benefits, includes social proof language)
3. Suggested price point (realistic for this type)
4. 5-8 relevant tags

Return JSON: { "title": "...", "description": "...", "price": 00, "tags": ["..."] }`,
        response_json_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            price: { type: "number" },
            tags: { type: "array", items: { type: "string" } }
          }
        }
      });
      setForm(f => ({
        ...f,
        title: result.title || f.title,
        description: result.description,
        price: result.price || f.price,
        tags: result.tags?.join(", ") || f.tags
      }));
    } catch (e) { console.error(e); }
    finally { setGenerating(false); }
  };

  const saveProduct = async () => {
    if (!form.title) return;
    try {
      const data = {
        ...form,
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
        status: "draft"
      };
      if (editingProduct) {
        const updated = await Product.update(editingProduct.id, data);
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? updated : p));
      } else {
        const created = await Product.create(data);
        setProducts(prev => [created, ...prev]);
      }
      setView("list");
      setForm({ title: "", type: "ebook", niche: "", description: "", price: 27, market_research_id: "", tags: "" });
      setEditingProduct(null);
    } catch (e) { console.error(e); }
  };

  const deleteProduct = async (id) => {
    await Product.delete(id);
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const getTypeConfig = (type) => PRODUCT_TYPES.find(t => t.id === type) || PRODUCT_TYPES[0];

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black mb-1">Product Builder</h1>
            <p className="text-gray-400">Create and manage all your digital products</p>
          </div>
          <Button className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 border-0" onClick={() => { setView("new"); setEditingProduct(null); }}>
            <Plus className="w-4 h-4 mr-2" /> New Product
          </Button>
        </div>

        {/* Product Type Selector */}
        {view === "new" && (
          <div className="space-y-6 mb-8">
            <div className="bg-white/3 rounded-2xl p-6 border border-purple-500/20">
              <h2 className="font-bold mb-4">Product Type</h2>
              <div className="grid grid-cols-3 md:grid-cols-7 gap-3">
                {PRODUCT_TYPES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setForm(f => ({ ...f, type: t.id }))}
                    className={`p-3 rounded-xl border transition-all text-center ${form.type === t.id ? "border-purple-500/50 bg-purple-500/10" : "border-white/5 bg-white/3 hover:bg-white/5"}`}
                  >
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${t.color} flex items-center justify-center mx-auto mb-2`}>
                      <t.icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-xs font-medium text-gray-300">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white/3 rounded-2xl p-6 border border-purple-500/20">
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Product Title</label>
                  <Input placeholder="e.g. The Ultimate Productivity Playbook" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Niche</label>
                  <Input placeholder="e.g. Productivity, Finance, AI" value={form.niche} onChange={e => setForm(f => ({ ...f, niche: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Price ($)</label>
                  <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) }))} className="bg-white/5 border-white/10 text-white" />
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">Tags (comma-separated)</label>
                  <Input placeholder="productivity, tools, templates" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600" />
                </div>
              </div>
              <div className="mb-4">
                <label className="text-sm text-gray-400 mb-2 block">Description</label>
                <Textarea placeholder="Product description..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={4} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 resize-none" />
              </div>
              <div className="flex gap-3">
                <Button onClick={generateWithAI} disabled={!form.niche || generating} variant="outline" className="border-purple-500/30 text-purple-300 hover:bg-purple-500/10">
                  {generating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : <><Sparkles className="w-4 h-4 mr-2" /> AI Generate</>}
                </Button>
                <Button onClick={saveProduct} disabled={!form.title} className="bg-gradient-to-r from-purple-600 to-violet-600 border-0">
                  <CheckCircle className="w-4 h-4 mr-2" /> Save Product
                </Button>
                <Button variant="ghost" className="text-gray-400" onClick={() => setView("list")}>Cancel</Button>
              </div>
            </div>
          </div>
        )}

        {/* Products Grid */}
        {view === "list" && (
          loading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-purple-400 animate-spin" /></div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white/2 rounded-2xl border border-white/5">
              <Package className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="font-bold text-gray-300 mb-2">No products yet</h3>
              <p className="text-gray-500 mb-6">Create your first digital product</p>
              <Button className="bg-gradient-to-r from-purple-600 to-violet-600 border-0" onClick={() => setView("new")}>
                <Plus className="w-4 h-4 mr-2" /> Create Product
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p, i) => {
                const typeConfig = getTypeConfig(p.type);
                return (
                  <div key={i} className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-purple-500/30 transition-all group">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${typeConfig.color} flex items-center justify-center`}>
                        <typeConfig.icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="text-gray-500 hover:text-white p-1" onClick={() => { setForm({ ...p, tags: p.tags?.join(", ") || "" }); setEditingProduct(p); setView("new"); }}>
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="text-gray-500 hover:text-red-400 p-1" onClick={() => deleteProduct(p.id)}>
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <h3 className="font-bold mb-1 line-clamp-2">{p.title}</h3>
                    <p className="text-xs text-gray-500 mb-3 line-clamp-2">{p.description}</p>
                    <div className="flex items-center justify-between mb-3">
                      <Badge className="text-xs bg-white/5 text-gray-400 border-white/10">{p.type?.replace("_", " ")}</Badge>
                      <span className="font-black text-green-400">${p.price || 0}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" className="flex-1 text-xs text-gray-400 hover:text-white border border-white/5 hover:border-white/15" onClick={() => navigate("/content-studio")}>
                        <Share2 className="w-3 h-3 mr-1" /> Content
                      </Button>
                      <Button size="sm" variant="ghost" className="flex-1 text-xs text-gray-400 hover:text-white border border-white/5 hover:border-white/15" onClick={() => navigate("/funnel-builder")}>
                        <Target className="w-3 h-3 mr-1" /> Funnel
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}
      </div>
    </Layout>
  );
}
