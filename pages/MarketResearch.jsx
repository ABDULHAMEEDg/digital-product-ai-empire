import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import { createPagesBrowserClient } from "@/api/base44Client";
import { MarketResearch } from "@/api/entities";
import { 
  TrendingUp, Search, Zap, Target, BarChart3, 
  Plus, ChevronRight, Trash2, Eye, BookOpen,
  Loader2, Sparkles, AlertCircle, CheckCircle,
  Star, Users, DollarSign, Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { InvokeLLM } from "@/api/integrations";

const ScoreBar = ({ label, score, color }) => (
  <div>
    <div className="flex justify-between text-xs mb-1">
      <span className="text-gray-400">{label}</span>
      <span className="font-bold" style={{ color }}>{score}/10</span>
    </div>
    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-1000"
        style={{ width: `${score * 10}%`, backgroundColor: color }}
      />
    </div>
  </div>
);

export default function MarketResearchPage() {
  const navigate = useNavigate();
  const [researches, setResearches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [niche, setNiche] = useState("");
  const [keywords, setKeywords] = useState("");
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("list"); // list | detail | new

  useEffect(() => { loadResearches(); }, []);

  const loadResearches = async () => {
    setLoading(true);
    try {
      const data = await MarketResearch.list("-created_date");
      setResearches(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const runResearch = async () => {
    if (!niche.trim()) return;
    setAnalyzing(true);
    try {
      const record = await MarketResearch.create({
        niche,
        keywords: keywords.split(",").map(k => k.trim()).filter(Boolean),
        status: "in_progress",
      });

      const prompt = `You are an expert digital product market researcher. Analyze this niche for digital product opportunities:

Niche: "${niche}"
Keywords: ${keywords}

Return a detailed JSON analysis with these exact fields:
{
  "market_demand_score": <1-10 number>,
  "competition_score": <1-10 number, lower = less competition>,
  "profit_potential_score": <1-10 number>,
  "opportunity_score": <1-10 number overall>,
  "trending_topics": [<5 specific trending topics in this niche>],
  "pain_points": [<6 specific pain points customers have in this niche>],
  "competitor_analysis": [
    {"name": "competitor name", "type": "type of product", "price_range": "$XX-$XX", "weakness": "gap they leave"},
    ... 3 competitors
  ],
  "recommended_products": [<5 specific digital product ideas with titles>],
  "social_trends": [<5 social media content trends in this niche>]
}

Be specific, data-driven, and actionable. Return ONLY the JSON, no other text.`;

      const result = await InvokeLLM({ prompt, response_json_schema: {
        type: "object",
        properties: {
          market_demand_score: { type: "number" },
          competition_score: { type: "number" },
          profit_potential_score: { type: "number" },
          opportunity_score: { type: "number" },
          trending_topics: { type: "array", items: { type: "string" } },
          pain_points: { type: "array", items: { type: "string" } },
          competitor_analysis: { type: "array" },
          recommended_products: { type: "array", items: { type: "string" } },
          social_trends: { type: "array", items: { type: "string" } }
        }
      }});

      const updated = await MarketResearch.update(record.id, {
        ...result,
        status: "completed",
      });

      setResearches(prev => [updated, ...prev.filter(r => r.id !== record.id)]);
      setSelected(updated);
      setView("detail");
      setNiche("");
      setKeywords("");
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  const deleteResearch = async (id) => {
    await MarketResearch.delete(id);
    setResearches(prev => prev.filter(r => r.id !== id));
    if (selected?.id === id) { setSelected(null); setView("list"); }
  };

  const getOpportunityColor = (score) => {
    if (score >= 8) return "#10b981";
    if (score >= 6) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black mb-1">Market Research AI</h1>
            <p className="text-gray-400">Find profitable niches with AI-powered market analysis</p>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 border-0"
            onClick={() => setView("new")}
          >
            <Plus className="w-4 h-4 mr-2" /> New Research
          </Button>
        </div>

        {view === "new" && (
          <div className="bg-white/3 rounded-2xl p-8 border border-purple-500/30 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg">AI Market Analysis</h2>
                <p className="text-sm text-gray-400">Enter a niche and AI will score demand, competition & profit potential</p>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Niche / Market</label>
                <Input
                  placeholder="e.g. Personal Finance for Millennials, AI Tools, Fitness..."
                  value={niche}
                  onChange={e => setNiche(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500"
                  onKeyDown={e => e.key === "Enter" && runResearch()}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Keywords (optional, comma-separated)</label>
                <Input
                  placeholder="e.g. budgeting, investing, passive income"
                  value={keywords}
                  onChange={e => setKeywords(e.target.value)}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={runResearch}
                disabled={!niche.trim() || analyzing}
                className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 border-0 flex-1 md:flex-none"
              >
                {analyzing ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing Market...</>
                ) : (
                  <><Zap className="w-4 h-4 mr-2" /> Analyze with AI</>
                )}
              </Button>
              <Button variant="ghost" className="text-gray-400" onClick={() => setView("list")}>Cancel</Button>
            </div>
          </div>
        )}

        {view === "detail" && selected && (
          <div className="mb-8">
            <Button variant="ghost" className="text-gray-400 mb-4 hover:text-white" onClick={() => setView("list")}>
              ← Back to All Research
            </Button>
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Scores */}
              <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                <h3 className="font-bold mb-5 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-purple-400" /> Scores
                </h3>
                <div className="space-y-4">
                  <ScoreBar label="Market Demand" score={selected.market_demand_score || 0} color="#8b5cf6" />
                  <ScoreBar label="Low Competition" score={selected.competition_score || 0} color="#3b82f6" />
                  <ScoreBar label="Profit Potential" score={selected.profit_potential_score || 0} color="#f59e0b" />
                </div>
                <div className="mt-6 p-4 rounded-xl text-center" style={{ background: `${getOpportunityColor(selected.opportunity_score || 0)}15`, borderColor: `${getOpportunityColor(selected.opportunity_score || 0)}30`, border: "1px solid" }}>
                  <div className="text-3xl font-black" style={{ color: getOpportunityColor(selected.opportunity_score || 0) }}>
                    {selected.opportunity_score || 0}/10
                  </div>
                  <div className="text-sm text-gray-400 mt-1">Opportunity Score</div>
                </div>
                <Button
                  className="w-full mt-4 bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/30"
                  onClick={() => navigate("/ebook-generator")}
                >
                  <BookOpen className="w-4 h-4 mr-2" /> Create Ebook From This
                </Button>
              </div>

              {/* Pain Points & Trends */}
              <div className="space-y-6">
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-400" /> Customer Pain Points
                  </h3>
                  <ul className="space-y-2">
                    {(selected.pain_points || []).map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="text-red-400 mt-0.5 flex-shrink-0">•</span> {p}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-400" /> Trending Topics
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {(selected.trending_topics || []).map((t, i) => (
                      <Badge key={i} className="bg-green-500/10 text-green-300 border-green-500/20 text-xs">{t}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Products & Social */}
              <div className="space-y-6">
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-400" /> Recommended Products
                  </h3>
                  <ul className="space-y-2">
                    {(selected.recommended_products || []).map((p, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-300 p-2 bg-white/3 rounded-lg hover:bg-white/5 cursor-pointer" onClick={() => navigate("/ebook-generator")}>
                        <CheckCircle className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                        <span className="flex-1">{p}</span>
                        <ChevronRight className="w-3 h-3 text-gray-600" />
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                  <h3 className="font-bold mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-400" /> Social Trends
                  </h3>
                  <div className="space-y-2">
                    {(selected.social_trends || []).map((s, i) => (
                      <div key={i} className="text-sm text-gray-300 flex items-center gap-2">
                        <span className="text-blue-400 text-xs font-bold">#{i + 1}</span> {s}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Competitor Analysis */}
            {selected.competitor_analysis?.length > 0 && (
              <div className="mt-6 bg-white/3 rounded-2xl p-6 border border-white/8">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Users className="w-4 h-4 text-orange-400" /> Competitor Analysis
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {selected.competitor_analysis.map((c, i) => (
                    <div key={i} className="bg-white/3 rounded-xl p-4 border border-white/5">
                      <div className="font-semibold mb-1">{c.name}</div>
                      <div className="text-xs text-gray-500 mb-2">{c.type} • {c.price_range}</div>
                      <div className="text-xs text-orange-300 bg-orange-500/10 rounded px-2 py-1">Gap: {c.weakness}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* List */}
        {(view === "list" || view === "new") && (
          <div>
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
              </div>
            ) : researches.length === 0 ? (
              <div className="text-center py-20 bg-white/2 rounded-2xl border border-white/5">
                <TrendingUp className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <h3 className="font-bold text-gray-300 mb-2">No research yet</h3>
                <p className="text-gray-500 mb-6">Start by analyzing your first niche above</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {researches.map((r, i) => (
                  <div key={i} className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-purple-500/30 transition-all cursor-pointer group" onClick={() => { setSelected(r); setView("detail"); }}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm mb-0.5 truncate">{r.niche}</h3>
                        <Badge className={`text-xs ${r.status === "completed" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"}`}>
                          {r.status}
                        </Badge>
                      </div>
                      <button onClick={e => { e.stopPropagation(); deleteResearch(r.id); }} className="text-gray-600 hover:text-red-400 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {r.status === "completed" && (
                      <>
                        <div className="grid grid-cols-3 gap-2 mb-3">
                          <div className="text-center p-2 bg-white/3 rounded-lg">
                            <div className="text-sm font-black text-purple-400">{r.market_demand_score}</div>
                            <div className="text-xs text-gray-500">Demand</div>
                          </div>
                          <div className="text-center p-2 bg-white/3 rounded-lg">
                            <div className="text-sm font-black text-blue-400">{r.competition_score}</div>
                            <div className="text-xs text-gray-500">Comp.</div>
                          </div>
                          <div className="text-center p-2 bg-white/3 rounded-lg">
                            <div className="text-sm font-black text-yellow-400">{r.profit_potential_score}</div>
                            <div className="text-xs text-gray-500">Profit</div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">{r.recommended_products?.length || 0} product ideas</span>
                          <span className="font-bold" style={{ color: getOpportunityColor(r.opportunity_score || 0) }}>
                            Score: {r.opportunity_score}/10
                          </span>
                        </div>
                      </>
                    )}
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
