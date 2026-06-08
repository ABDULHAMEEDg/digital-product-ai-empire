import { useState, useEffect } from "react";
import Layout from "./Layout";
import { Funnel, Product } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import {
  Target, Plus, Sparkles, Loader2, ChevronDown, ChevronUp,
  Mail, Globe, ShoppingCart, Gift, TrendingUp, CheckCircle,
  Copy, Check, Trash2, Eye, ArrowRight, DollarSign,
  MessageSquare, Users, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function FunnelBuilderPage() {
  const [funnels, setFunnels] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genStep, setGenStep] = useState("");
  const [view, setView] = useState("list");
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [copied, setCopied] = useState(null);
  const [genType, setGenType] = useState("full"); // full | landing | sales | email | dm

  const [form, setForm] = useState({ name: "", product_id: "", price: 27, niche: "" });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [f, p] = await Promise.all([Funnel.list("-created_date"), Product.list()]);
      setFunnels(f); setProducts(p);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const generateFunnel = async () => {
    if (!form.name) return;
    setGenerating(true);
    const product = products.find(p => p.id === form.product_id);
    const context = product ? `Product: "${product.title}" - ${product.description} - Price: $${product.price}` : `Product: "${form.name}" - Niche: ${form.niche} - Price: $${form.price}`;

    try {
      setGenStep("Building landing page...");
      const landingResult = await InvokeLLM({
        prompt: `Create a high-converting landing page for:
${context}

Return JSON: {
  "headline": "powerful headline (10 words max)",
  "subheadline": "supporting headline (20 words max)",
  "body": "landing page body copy with benefits, features, social proof (300 words)",
  "cta_text": "CTA button text"
}`,
        response_json_schema: { type: "object", properties: { headline: { type: "string" }, subheadline: { type: "string" }, body: { type: "string" }, cta_text: { type: "string" } } }
      });

      setGenStep("Crafting sales page...");
      const salesResult = await InvokeLLM({
        prompt: `Create a persuasive sales page for:
${context}

Return JSON: {
  "headline": "sales headline (emotional, benefit-focused)",
  "body": "full sales page copy with: pain points, solution, features, benefits, social proof, guarantee (500 words)",
  "price": ${form.price || product?.price || 27},
  "guarantee": "money-back guarantee statement",
  "testimonials": ["testimonial 1", "testimonial 2", "testimonial 3"]
}`,
        response_json_schema: { type: "object", properties: { headline: { type: "string" }, body: { type: "string" }, price: { type: "number" }, guarantee: { type: "string" }, testimonials: { type: "array", items: { type: "string" } } } }
      });

      setGenStep("Writing 7-day email sequence...");
      const emailResult = await InvokeLLM({
        prompt: `Create a 7-email nurture sequence for:
${context}

Return JSON array: [
  { "day": 1, "subject": "...", "body": "full email body (200 words, personal, story-driven)" },
  ... 7 emails total
]

Email 1: Welcome + deliver value
Email 2: Story + problem
Email 3: Solution reveal
Email 4: Case study/proof
Email 5: Objection handling
Email 6: Urgency
Email 7: Final offer + bonus`,
        response_json_schema: { type: "array", items: { type: "object", properties: { day: { type: "number" }, subject: { type: "string" }, body: { type: "string" } } } }
      });

      setGenStep("Creating upsell & lead magnet...");
      const upsellResult = await InvokeLLM({
        prompt: `Create an upsell offer and lead magnet for:
${context}

Return JSON: {
  "upsell": { "title": "...", "price": 97, "description": "compelling upsell offer (100 words)" },
  "lead_magnet": { "title": "free lead magnet title", "description": "what it includes and why it's valuable (100 words)" }
}`,
        response_json_schema: {
          type: "object",
          properties: {
            upsell: { type: "object", properties: { title: { type: "string" }, price: { type: "number" }, description: { type: "string" } } },
            lead_magnet: { type: "object", properties: { title: { type: "string" }, description: { type: "string" } } }
          }
        }
      });

      setGenStep("Saving funnel...");
      const funnel = await Funnel.create({
        name: form.name,
        product_id: form.product_id || null,
        landing_page: landingResult,
        sales_page: salesResult,
        email_sequence: Array.isArray(emailResult) ? emailResult : [],
        upsell: upsellResult.upsell,
        lead_magnet: upsellResult.lead_magnet,
        status: "draft",
        total_leads: 0, total_sales: 0
      });

      setFunnels(prev => [funnel, ...prev]);
      setSelected(funnel);
      setView("detail");
      setForm({ name: "", product_id: "", price: 27, niche: "" });
    } catch (e) { console.error(e); }
    finally { setGenerating(false); setGenStep(""); }
  };

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const toggleExpand = (key) => setExpanded(p => ({ ...p, [key]: !p[key] }));

  const SectionCard = ({ icon: Icon, title, colorClass, sectionKey, children }) => (
    <div className="bg-white/3 rounded-2xl border border-white/8 overflow-hidden">
      <button className="w-full flex items-center gap-3 p-5 hover:bg-white/3 transition-colors" onClick={() => toggleExpand(sectionKey)}>
        <Icon className={`w-5 h-5 ${colorClass} flex-shrink-0`} />
        <span className="font-bold flex-1 text-left">{title}</span>
        {expanded[sectionKey] ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
      </button>
      {expanded[sectionKey] && <div className="px-5 pb-5 border-t border-white/5">{children}</div>}
    </div>
  );

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black mb-1">Funnel Builder</h1>
            <p className="text-gray-400">AI-generated landing pages, sales pages, emails & upsells</p>
          </div>
          <Button className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 border-0" onClick={() => setView("new")}>
            <Plus className="w-4 h-4 mr-2" /> Build Funnel
          </Button>
        </div>

        {view === "new" && (
          <div className="bg-white/3 rounded-2xl p-8 border border-orange-500/20 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold">AI Funnel Generator</h2>
                <p className="text-sm text-gray-400">Complete funnel: landing page + sales page + 7 emails + upsell</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Funnel Name *</label>
                <Input placeholder="e.g. Productivity Empire Launch" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Product (optional)</label>
                <select value={form.product_id} onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))} className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none">
                  <option value="" className="bg-gray-900">No product selected</option>
                  {products.map(p => <option key={p.id} value={p.id} className="bg-gray-900">{p.title}</option>)}
                </select>
              </div>
              {!form.product_id && (
                <>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Niche</label>
                    <Input placeholder="e.g. Productivity, Finance" value={form.niche} onChange={e => setForm(f => ({ ...f, niche: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-2 block">Price ($)</label>
                    <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: parseFloat(e.target.value) }))} className="bg-white/5 border-white/10 text-white" />
                  </div>
                </>
              )}
            </div>
            <div className="flex gap-3">
              <Button onClick={generateFunnel} disabled={!form.name || generating} className="bg-gradient-to-r from-orange-600 to-amber-600 border-0">
                {generating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {genStep}</> : <><Zap className="w-4 h-4 mr-2" /> Generate Full Funnel</>}
              </Button>
              <Button variant="ghost" className="text-gray-400" onClick={() => setView("list")}>Cancel</Button>
            </div>
          </div>
        )}

        {view === "detail" && selected && (
          <div>
            <Button variant="ghost" className="text-gray-400 mb-4" onClick={() => setView("list")}>← Back</Button>
            <h2 className="text-xl font-black mb-6">{selected.name}</h2>
            <div className="space-y-4">
              <SectionCard icon={Globe} title="Landing Page" colorClass="text-blue-400" sectionKey="landing">
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Headline</p>
                    <p className="font-black text-xl">{selected.landing_page?.headline}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Subheadline</p>
                    <p className="text-gray-300">{selected.landing_page?.subheadline}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Body Copy</p>
                    <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{selected.landing_page?.body}</p>
                  </div>
                  <Button size="sm" className="bg-orange-500 text-white border-0 rounded-lg">{selected.landing_page?.cta_text}</Button>
                </div>
              </SectionCard>

              <SectionCard icon={ShoppingCart} title="Sales Page" colorClass="text-green-400" sectionKey="sales">
                <div className="mt-4 space-y-3">
                  <p className="font-black text-xl">{selected.sales_page?.headline}</p>
                  <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{selected.sales_page?.body}</p>
                  <div className="flex items-center gap-4">
                    <span className="text-3xl font-black text-green-400">${selected.sales_page?.price}</span>
                    <span className="text-sm text-gray-400">{selected.sales_page?.guarantee}</span>
                  </div>
                  {selected.sales_page?.testimonials?.map((t, i) => (
                    <div key={i} className="p-3 bg-white/3 rounded-xl border border-white/5 text-sm text-gray-300 italic">"{t}"</div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard icon={Gift} title="Lead Magnet" colorClass="text-purple-400" sectionKey="lead">
                <div className="mt-4">
                  <p className="font-bold mb-1">{selected.lead_magnet?.title}</p>
                  <p className="text-sm text-gray-300">{selected.lead_magnet?.description}</p>
                </div>
              </SectionCard>

              <SectionCard icon={Mail} title={`Email Sequence (${selected.email_sequence?.length || 0} emails)`} colorClass="text-yellow-400" sectionKey="email">
                <div className="mt-4 space-y-3">
                  {(selected.email_sequence || []).map((e, i) => (
                    <div key={i} className="border border-white/5 rounded-xl overflow-hidden">
                      <div className="flex items-center gap-3 p-3 bg-white/3">
                        <span className="w-7 h-7 rounded-lg bg-yellow-500/20 text-yellow-400 text-xs font-black flex items-center justify-center">D{e.day}</span>
                        <span className="flex-1 text-sm font-semibold">{e.subject}</span>
                        <button onClick={() => copyText(`email-${i}`, `Subject: ${e.subject}\n\n${e.body}`)} className="text-gray-500 hover:text-white p-1">
                          {copied === `email-${i}` ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                      <div className="p-3">
                        <p className="text-xs text-gray-400 leading-relaxed">{e.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>

              <SectionCard icon={TrendingUp} title="Upsell Offer" colorClass="text-orange-400" sectionKey="upsell">
                <div className="mt-4">
                  <p className="font-bold text-lg">{selected.upsell?.title}</p>
                  <p className="text-2xl font-black text-orange-400 my-2">${selected.upsell?.price}</p>
                  <p className="text-sm text-gray-300">{selected.upsell?.description}</p>
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {view === "list" && (
          loading ? (
            <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-orange-400 animate-spin" /></div>
          ) : funnels.length === 0 ? (
            <div className="text-center py-20 bg-white/2 rounded-2xl border border-white/5">
              <Target className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="font-bold text-gray-300 mb-2">No funnels yet</h3>
              <p className="text-gray-500 mb-6">Build your first complete sales funnel with AI</p>
              <Button className="bg-gradient-to-r from-orange-600 to-amber-600 border-0" onClick={() => setView("new")}>
                <Plus className="w-4 h-4 mr-2" /> Build First Funnel
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {funnels.map((f, i) => (
                <div key={i} className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-orange-500/30 transition-all cursor-pointer group" onClick={() => { setSelected(f); setView("detail"); setExpanded({ landing: true }); }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <Badge className={`text-xs ${f.status === "active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>{f.status}</Badge>
                  </div>
                  <h3 className="font-bold mb-3">{f.name}</h3>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-white/3 rounded-lg p-2">
                      <div className="font-bold text-blue-400">{f.email_sequence?.length || 0}</div>
                      <div className="text-gray-500">Emails</div>
                    </div>
                    <div className="bg-white/3 rounded-lg p-2">
                      <div className="font-bold text-green-400">{f.total_leads || 0}</div>
                      <div className="text-gray-500">Leads</div>
                    </div>
                    <div className="bg-white/3 rounded-lg p-2">
                      <div className="font-bold text-orange-400">{f.total_sales || 0}</div>
                      <div className="text-gray-500">Sales</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </Layout>
  );
}
