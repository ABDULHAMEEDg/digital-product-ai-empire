import { useState, useEffect } from "react";
import Layout from "./Layout";
import { Sale, Product, Customer, Content, Ebook, Campaign } from "@/api/entities";
import {
  BarChart3, TrendingUp, DollarSign, Users, Share2,
  BookOpen, Target, Zap, ArrowUp, ArrowDown,
  Calendar, Filter, RefreshCw, Loader2,
  ShoppingCart, Eye, MousePointer, Mail
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];

const StatCard = ({ label, value, icon: Icon, change, positive, color, sub }) => (
  <div className="bg-white/3 rounded-2xl p-5 border border-white/8 hover:border-white/15 transition-all">
    <div className="flex items-center justify-between mb-3">
      <Icon className={`w-5 h-5 ${color}`} />
      {change !== undefined && (
        <span className={`text-xs font-semibold flex items-center gap-0.5 ${positive ? "text-green-400" : "text-red-400"}`}>
          {positive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
          {change}
        </span>
      )}
    </div>
    <div className="text-2xl font-black mb-0.5">{value}</div>
    <div className="text-xs text-gray-500">{label}</div>
    {sub && <div className="text-xs text-gray-600 mt-1">{sub}</div>}
  </div>
);

export default function AnalyticsDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("30d");
  const [data, setData] = useState({
    sales: [], products: [], customers: [], content: [], ebooks: [], campaigns: []
  });

  useEffect(() => { loadData(); }, [range]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sales, products, customers, content, ebooks, campaigns] = await Promise.all([
        Sale.list("-created_date"),
        Product.list(),
        Customer.list(),
        Content.list(),
        Ebook.list(),
        Campaign.list(),
      ]);
      setData({ sales, products, customers, content, ebooks, campaigns });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  // Computed stats
  const totalRevenue = data.sales.filter(s => s.status === "completed").reduce((sum, s) => sum + (s.amount || 0), 0);
  const totalSales = data.sales.filter(s => s.status === "completed").length;
  const totalLeads = data.customers.filter(c => c.status === "lead").length;
  const totalCustomers = data.customers.filter(c => c.status === "customer" || c.status === "vip").length;
  const avgOrder = totalSales > 0 ? totalRevenue / totalSales : 0;
  const convRate = (data.customers.length > 0 ? (totalCustomers / data.customers.length) * 100 : 0).toFixed(1);

  // Mock chart data (in real app would be time-series from sales)
  const revenueData = Array.from({ length: 30 }, (_, i) => ({
    day: `Day ${i + 1}`,
    revenue: Math.floor(Math.random() * 800 + 200),
    leads: Math.floor(Math.random() * 50 + 10),
  }));

  const platformData = [
    { name: "Instagram", value: 35 },
    { name: "TikTok", value: 28 },
    { name: "Email", value: 18 },
    { name: "Facebook", value: 10 },
    { name: "X", value: 6 },
    { name: "Snapchat", value: 3 },
  ];

  const contentData = [
    { platform: "Instagram", posts: data.content.filter(c => c.platform === "instagram").length },
    { platform: "TikTok", posts: data.content.filter(c => c.platform === "tiktok").length },
    { platform: "X", posts: data.content.filter(c => c.platform === "x").length },
    { platform: "Facebook", posts: data.content.filter(c => c.platform === "facebook").length },
    { platform: "Email", posts: data.content.filter(c => c.platform === "email").length },
    { platform: "Snapchat", posts: data.content.filter(c => c.platform === "snapchat").length },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1a1a2e] border border-white/10 rounded-xl p-3 text-xs">
          <p className="text-gray-400 mb-1">{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color }} className="font-bold">
              {p.name}: {p.name === "revenue" ? `$${p.value}` : p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <div className="p-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black mb-1">Analytics</h1>
            <p className="text-gray-400">Track revenue, content performance & funnel metrics</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-white/5 rounded-xl p-1 border border-white/8">
              {["7d", "30d", "90d", "all"].map(r => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${range === r ? "bg-purple-600 text-white" : "text-gray-400 hover:text-white"}`}
                >
                  {r}
                </button>
              ))}
            </div>
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={loadData}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <Loader2 className="w-10 h-10 text-purple-400 animate-spin" />
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard label="Total Revenue" value={`$${totalRevenue.toLocaleString()}`} icon={DollarSign} change="12%" positive color="text-green-400" />
              <StatCard label="Total Sales" value={totalSales} icon={ShoppingCart} change="8%" positive color="text-blue-400" />
              <StatCard label="Total Leads" value={totalLeads} icon={Users} change="23%" positive color="text-purple-400" />
              <StatCard label="Avg Order Value" value={`$${avgOrder.toFixed(0)}`} icon={TrendingUp} change="5%" positive color="text-yellow-400" />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard label="Conversion Rate" value={`${convRate}%`} icon={Target} color="text-pink-400" />
              <StatCard label="Content Pieces" value={data.content.length} icon={Share2} color="text-orange-400" />
              <StatCard label="Ebooks Created" value={data.ebooks.length} icon={BookOpen} color="text-cyan-400" />
              <StatCard label="Products" value={data.products.length} icon={Zap} color="text-indigo-400" />
            </div>

            {/* Revenue Chart */}
            <div className="bg-white/3 rounded-2xl p-6 border border-white/8 mb-6">
              <h2 className="font-bold mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-purple-400" /> Revenue & Leads (Last 30 Days)
              </h2>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="leadsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" fill="url(#revGrad)" strokeWidth={2} name="revenue" />
                  <Area type="monotone" dataKey="leads" stroke="#3b82f6" fill="url(#leadsGrad)" strokeWidth={2} name="leads" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-6">
              {/* Platform Revenue Breakdown */}
              <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                <h2 className="font-bold mb-6 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-blue-400" /> Revenue by Platform
                </h2>
                <div className="flex items-center gap-6">
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={platformData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                        {platformData.map((entry, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => [`${v}%`, ""]} contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", fontSize: "12px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 flex-shrink-0">
                    {platformData.map((p, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                        <span className="text-gray-400 w-20">{p.name}</span>
                        <span className="font-bold">{p.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Content by Platform */}
              <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
                <h2 className="font-bold mb-6 flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-pink-400" /> Content Generated by Platform
                </h2>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={contentData} barSize={28}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="platform" tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", fontSize: "12px" }} />
                    <Bar dataKey="posts" radius={[6, 6, 0, 0]}>
                      {contentData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Products Table */}
            <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
              <h2 className="font-bold mb-5 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" /> Top Products
              </h2>
              {data.products.length === 0 ? (
                <p className="text-gray-500 text-sm py-4 text-center">No products yet — create your first product!</p>
              ) : (
                <div className="space-y-2">
                  {data.products.slice(0, 5).map((p, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 bg-white/3 rounded-xl hover:bg-white/5 transition-all">
                      <span className="w-7 h-7 rounded-lg bg-yellow-500/20 text-yellow-400 text-xs font-black flex items-center justify-center">#{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{p.title}</p>
                        <p className="text-xs text-gray-500">{p.type} • {p.niche}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-400">${(p.revenue || 0).toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{p.sales_count || 0} sales</p>
                      </div>
                      <Badge className={`text-xs ${p.status === "active" ? "bg-green-500/10 text-green-400 border-green-500/20" : "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>
                        {p.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
