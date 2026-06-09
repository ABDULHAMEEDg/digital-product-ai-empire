import { useState } from "react";
import Layout from "./Layout";
import { InvokeLLM } from "@/api/integrations";
import { Product } from "@/api/entities";
import { useEffect } from "react";
import {
  MessageSquare, Sparkles, Loader2, Copy, Check,
  ChevronDown, Zap, Target, RefreshCw, Star,
  ArrowRight, Brain, Shield, TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const SCRIPT_TYPES = [
  { id: "dm_intro", label: "DM Intro Script", icon: MessageSquare, color: "from-blue-500 to-cyan-500", desc: "First message to a cold prospect" },
  { id: "follow_up", label: "Follow-Up Script", icon: RefreshCw, color: "from-purple-500 to-violet-500", desc: "Re-engage someone who ghosted" },
  { id: "objection", label: "Objection Handler", icon: Shield, color: "from-orange-500 to-red-500", desc: "Overcome price, time & trust objections" },
  { id: "closing", label: "Closing Script", icon: Target, color: "from-green-500 to-emerald-500", desc: "Close the sale with confidence" },
  { id: "upsell", label: "Upsell Script", icon: TrendingUp, color: "from-pink-500 to-rose-500", desc: "Sell the next product to existing buyers" },
  { id: "testimonial", label: "Testimonial Request", icon: Star, color: "from-yellow-500 to-amber-500", desc: "Get 5-star reviews from happy customers" },
];

export default function SalesAssistantPage() {
  const [scriptType, setScriptType] = useState("dm_intro");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [products, setProducts] = useState([]);
  const [copied, setCopied] = useState(null);
  const [form, setForm] = useState({
    product_id: "", prospect_name: "", prospect_niche: "",
    objection: "", custom_context: ""
  });

  useEffect(() => {
    Product.list().then(setProducts).catch(console.error);
  }, []);

  const generateScript = async () => {
    setGenerating(true);
    setResult(null);
    try {
      const product = products.find(p => p.id === form.product_id);
      const productContext = product
        ? `Product: "${product.title}" - ${product.description} - Price: $${product.price}`
        : "Digital product / ebook / course";

      const prompts = {
        dm_intro: `Write 3 variations of a cold DM intro script for selling a digital product.
${productContext}
Prospect name: ${form.prospect_name || "the prospect"}
Prospect niche/context: ${form.prospect_niche || "general"}
${form.custom_context ? `Extra context: ${form.custom_context}` : ""}

Requirements:
- Under 100 words each
- Not salesy or pushy
- Leads with value/curiosity
- Natural, conversational tone
- Include a soft CTA question

Return JSON: { "scripts": ["script 1", "script 2", "script 3"], "tips": ["tip 1", "tip 2", "tip 3"] }`,

        follow_up: `Write 3 follow-up DM scripts for someone who saw your message but didn't reply.
${productContext}
${form.custom_context ? `Context: ${form.custom_context}` : ""}

Requirements:
- Acknowledge silence without being needy
- Re-ignite curiosity
- Short (under 80 words)
- Each script has a different angle

Return JSON: { "scripts": ["script 1", "script 2", "script 3"], "tips": ["tip 1", "tip 2", "tip 3"] }`,

        objection: `Write powerful objection-handling scripts for selling a digital product.
${productContext}
Main objection: "${form.objection || "It's too expensive"}"
${form.custom_context ? `Context: ${form.custom_context}` : ""}

Write 3 different ways to handle this objection:
1. Empathy + reframe
2. ROI / value-based response  
3. Story / social proof response

Return JSON: { "scripts": ["response 1", "response 2", "response 3"], "tips": ["tip 1", "tip 2", "tip 3"] }`,

        closing: `Write 3 closing scripts to seal the deal on a digital product sale.
${productContext}
${form.prospect_name ? `Prospect: ${form.prospect_name}` : ""}
${form.custom_context ? `Context: ${form.custom_context}` : ""}

Each script should:
- Create urgency without being pushy
- Make the decision feel easy
- Include a direct ask to buy
- Under 120 words

Return JSON: { "scripts": ["script 1", "script 2", "script 3"], "tips": ["tip 1", "tip 2", "tip 3"] }`,

        upsell: `Write 3 upsell scripts to offer a premium product to an existing buyer.
Original product: ${productContext}
${form.custom_context ? `Upsell context: ${form.custom_context}` : "Upsell to a higher-tier offer"}

Scripts should:
- Acknowledge their purchase/success
- Bridge to the next level
- Make it a no-brainer
- Under 150 words

Return JSON: { "scripts": ["script 1", "script 2", "script 3"], "tips": ["tip 1", "tip 2", "tip 3"] }`,

        testimonial: `Write 3 scripts to request a testimonial from a happy customer.
${productContext}
${form.custom_context ? `Context: ${form.custom_context}` : ""}

Scripts should:
- Feel personal and genuine
- Make it easy for them to respond
- Ask specific questions to get rich testimonials
- Under 100 words

Return JSON: { "scripts": ["script 1", "script 2", "script 3"], "tips": ["tip 1", "tip 2", "tip 3"] }`,
      };

      const res = await InvokeLLM({
        prompt: prompts[scriptType],
        response_json_schema: {
          type: "object",
          properties: {
            scripts: { type: "array", items: { type: "string" } },
            tips: { type: "array", items: { type: "string" } }
          }
        }
      });
      setResult(res);
    } catch (e) { console.error(e); }
    finally { setGenerating(false); }
  };

  const copyScript = (idx, text) => {
    navigator.clipboard.writeText(text);
    setCopied(idx);
    setTimeout(() => setCopied(null), 2000);
  };

  const selected = SCRIPT_TYPES.find(s => s.id === scriptType);

  return (
    <Layout>
      <div className="p-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black mb-1">AI Sales Assistant</h1>
          <p className="text-gray-400">Generate DM scripts, objection handlers & closing scripts</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Left: Script Type Picker */}
          <div className="lg:col-span-2 space-y-3">
            {SCRIPT_TYPES.map(s => (
              <button
                key={s.id}
                onClick={() => { setScriptType(s.id); setResult(null); }}
                className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-all text-left ${
                  scriptType === s.id
                    ? "border-purple-500/40 bg-purple-500/10"
                    : "border-white/5 bg-white/3 hover:bg-white/5 hover:border-white/10"
                }`}
              >
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center flex-shrink-0`}>
                  <s.icon className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold ${scriptType === s.id ? "text-purple-300" : "text-gray-200"}`}>{s.label}</p>
                  <p className="text-xs text-gray-500 truncate">{s.desc}</p>
                </div>
                {scriptType === s.id && <ChevronDown className="w-4 h-4 text-purple-400 flex-shrink-0 rotate-[-90deg]" />}
              </button>
            ))}
          </div>

          {/* Right: Config + Output */}
          <div className="lg:col-span-3 space-y-4">
            {/* Config */}
            <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
              <div className="flex items-center gap-2 mb-5">
                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${selected?.color} flex items-center justify-center`}>
                  {selected && <selected.icon className="w-4 h-4 text-white" />}
                </div>
                <h2 className="font-bold">{selected?.label}</h2>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400 mb-2 block">Product</label>
                  <select
                    value={form.product_id}
                    onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none"
                  >
                    <option value="" className="bg-gray-900">General digital product</option>
                    {products.map(p => <option key={p.id} value={p.id} className="bg-gray-900">{p.title}</option>)}
                  </select>
                </div>

                {(scriptType === "dm_intro" || scriptType === "closing" || scriptType === "upsell") && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-400 mb-2 block">Prospect Name</label>
                      <Input placeholder="e.g. Sarah" value={form.prospect_name} onChange={e => setForm(f => ({ ...f, prospect_name: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-400 mb-2 block">Their Niche/Interest</label>
                      <Input placeholder="e.g. fitness, business" value={form.prospect_niche} onChange={e => setForm(f => ({ ...f, prospect_niche: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 text-sm" />
                    </div>
                  </div>
                )}

                {scriptType === "objection" && (
                  <div>
                    <label className="text-xs text-gray-400 mb-2 block">The Objection</label>
                    <Input placeholder="e.g. It's too expensive, I don't have time..." value={form.objection} onChange={e => setForm(f => ({ ...f, objection: e.target.value }))} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600" />
                  </div>
                )}

                <div>
                  <label className="text-xs text-gray-400 mb-2 block">Extra Context (optional)</label>
                  <Textarea placeholder="Any additional context about your offer, audience or situation..." value={form.custom_context} onChange={e => setForm(f => ({ ...f, custom_context: e.target.value }))} rows={2} className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 resize-none text-sm" />
                </div>
              </div>

              <Button
                onClick={generateScript}
                disabled={generating}
                className="w-full mt-4 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 border-0"
              >
                {generating
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating Scripts...</>
                  : <><Sparkles className="w-4 h-4 mr-2" /> Generate 3 Scripts</>
                }
              </Button>
            </div>

            {/* Output */}
            {result && (
              <div className="space-y-3">
                {result.scripts?.map((script, i) => (
                  <div key={i} className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-purple-500/20 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <Badge className="bg-purple-500/10 text-purple-300 border-purple-500/20 text-xs">Script {i + 1}</Badge>
                      <button onClick={() => copyScript(i, script)} className="text-gray-500 hover:text-white transition-colors p-1">
                        {copied === i ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{script}</p>
                  </div>
                ))}

                {result.tips?.length > 0 && (
                  <div className="bg-blue-500/5 rounded-2xl p-5 border border-blue-500/20">
                    <h3 className="font-bold text-blue-300 mb-3 flex items-center gap-2">
                      <Brain className="w-4 h-4" /> Pro Tips
                    </h3>
                    <ul className="space-y-1.5">
                      {result.tips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-blue-400 flex-shrink-0 font-bold text-xs mt-0.5">{i + 1}.</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
