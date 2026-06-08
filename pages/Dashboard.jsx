import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import { 
  TrendingUp, BookOpen, Share2, Target, BarChart3, 
  DollarSign, Users, Zap, ArrowRight, Plus,
  Sparkles, Package, Star, Activity, Brain,
  ChevronUp, Eye, MousePointer
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product } from "@/api/entities";
import { Ebook } from "@/api/entities";
import { Sale } from "@/api/entities";
import { Content } from "@/api/entities";

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ products: 0, ebooks: 0, content: 0, revenue: 0 });
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [products, ebooks, content, sales] = await Promise.all([
        Product.list(),
        Ebook.list(),
        Content.list(),
        Sale.filter({ status: "completed" }),
      ]);
      const revenue = sales.reduce((sum, s) => sum + (s.amount || 0), 0);
      setStats({ products: products.length, ebooks: ebooks.length, content: content.length, revenue });
      setRecentProducts(products.slice(0, 4));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { label: "Research a Niche", icon: TrendingUp, path: "/market-research", color: "from-purple-600 to-violet-600", desc: "Find profitable opportunities" },
    { label: "Create Ebook", icon: BookOpen, path: "/ebook-generator", color: "from-blue-600 to-cyan-600", desc: "Generate with AI in minutes" },
    { label: "Generate Content", icon: Share2, path: "/content-studio", color: "from-pink-600 to-rose-600", desc: "100+ posts for all platforms" },
    { label: "Build Funnel", icon: Target, path: "/funnel-builder", color: "from-orange-600 to-amber-600", desc: "Landing pages & email flows" },
  ];

  const statCards = [
    { label: "Total Revenue", value: `$${stats.revenue.toLocaleString()}`, icon: DollarSign, change: "+12%", color: "text-green-400" },
    { label: "Products Created", value: stats.products, icon: Package, change: "+3", color: "text-purple-400" },
    { label: "Ebooks Generated", value: stats.ebooks, icon: BookOpen, change: "+1", color: "text-blue-400" },
    { label: "Content Pieces", value: stats.content, icon: Share2, change: "+24", color: "text-pink-400" },
  ];

  const automations = [
    { name: "Research → Ebook", status: "ready", icon: Brain, desc: "Find niche → create product auto" },
    { name: "Ebook → 100 Posts", status: "ready", icon: Zap, desc: "Repurpose ebook into social content" },
    { name: "Ebook → Sales Page", status: "ready", icon: Target, desc: "Generate full funnel from ebook" },
    { name: "Content → Schedule", status: "ready", icon: Activity, desc: "Plan & schedule all content" },
  ];

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-black mb-1">
              Welcome to Your{" "}
              <span className="bg-gradient-to-r from-purple-400 to-violet-300 bg-clip-text text-transparent">
                Empire
              </span> 👑
            </h1>
            <p className="text-gray-400">Your AI-powered digital business command center</p>
          </div>
          <Button
            className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 border-0 shadow-lg shadow-purple-900/40"
            onClick={() => navigate("/market-research")}
          >
            <Plus className="w-4 h-4 mr-2" />
            New Research
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <div key={i} className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-white/15 transition-all">
              <div className="flex items-center justify-between mb-3">
                <s.icon className={`w-5 h-5 ${s.color}`} />
                <span className="text-xs text-green-400 font-medium flex items-center gap-0.5">
                  <ChevronUp className="w-3 h-3" />{s.change}
                </span>
              </div>
              <div className="text-2xl font-black mb-0.5">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-4 text-gray-200">Quick Actions</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((a, i) => (
              <button
                key={i}
                onClick={() => navigate(a.path)}
                className="group bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-purple-500/30 transition-all duration-200 hover:bg-white/5 text-left"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                  <a.icon className="w-5 h-5 text-white" />
                </div>
                <div className="font-semibold text-sm mb-1">{a.label}</div>
                <div className="text-xs text-gray-500">{a.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* AI Automations */}
          <div className="lg:col-span-1 bg-white/3 rounded-2xl p-6 border border-white/8">
            <div className="flex items-center gap-2 mb-5">
              <Zap className="w-5 h-5 text-purple-400" />
              <h2 className="font-bold text-gray-200">AI Automations</h2>
            </div>
            <div className="space-y-3">
              {automations.map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white/3 rounded-xl border border-white/5 hover:border-purple-500/20 transition-all cursor-pointer group">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center flex-shrink-0">
                    <a.icon className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-gray-200">{a.name}</div>
                    <div className="text-xs text-gray-500 truncate">{a.desc}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-gray-600 group-hover:text-purple-400 transition-colors flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Recent Products */}
          <div className="lg:col-span-2 bg-white/3 rounded-2xl p-6 border border-white/8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-purple-400" />
                <h2 className="font-bold text-gray-200">Your Products</h2>
              </div>
              <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300 text-xs" onClick={() => navigate("/product-builder")}>
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
            {recentProducts.length === 0 ? (
              <div className="text-center py-10">
                <Package className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 text-sm mb-4">No products yet. Start with market research!</p>
                <Button 
                  size="sm"
                  className="bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/30"
                  onClick={() => navigate("/market-research")}
                >
                  <TrendingUp className="w-4 h-4 mr-2" /> Research a Niche
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentProducts.map((p, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 bg-white/3 rounded-xl border border-white/5">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600/30 to-violet-600/20 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-purple-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate">{p.title}</div>
                      <div className="text-xs text-gray-500">{p.type} • {p.niche}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-green-400">${p.price || 0}</div>
                      <div className="text-xs text-gray-500">{p.sales_count || 0} sales</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Platform Channels */}
        <div className="mt-6 bg-white/3 rounded-2xl p-6 border border-white/8">
          <h2 className="font-bold text-gray-200 mb-4">Supported Platforms</h2>
          <div className="flex flex-wrap gap-3">
            {["Instagram", "TikTok", "Snapchat", "X (Twitter)", "Facebook", "Email"].map((p, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/5 rounded-full px-4 py-2 border border-white/10">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-sm font-medium">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
