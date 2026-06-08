import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, Zap, TrendingUp, BookOpen, Share2, 
  BarChart3, ArrowRight, Star, CheckCircle, 
  Brain, Target, DollarSign, Rocket
} from "lucide-react";

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    { icon: TrendingUp, title: "AI Market Research", desc: "Find profitable niches with demand scores, competition analysis & opportunity ratings", color: "from-purple-500 to-violet-600" },
    { icon: BookOpen, title: "Ebook Generator", desc: "One-click AI ebook creation with full chapters, cover briefs & PDF export", color: "from-blue-500 to-cyan-600" },
    { icon: Share2, title: "Content Engine", desc: "Generate 100s of posts for Instagram, TikTok, Snapchat, X & Facebook instantly", color: "from-pink-500 to-rose-600" },
    { icon: Target, title: "Funnel Builder", desc: "AI-crafted landing pages, sales pages, email sequences & upsell funnels", color: "from-orange-500 to-amber-600" },
    { icon: Brain, title: "AI Sales Assistant", desc: "DM scripts, objection handling, follow-up sequences & closing scripts", color: "from-green-500 to-emerald-600" },
    { icon: BarChart3, title: "Analytics Dashboard", desc: "Track revenue, conversions, CAC, MRR and content performance in real time", color: "from-indigo-500 to-blue-600" },
  ];

  const steps = [
    { num: "01", title: "Research Market", desc: "AI analyzes trends, demand & competition to find your perfect niche" },
    { num: "02", title: "Create Product", desc: "Generate a full ebook or digital product in minutes with AI" },
    { num: "03", title: "Build Content", desc: "Generate 100s of posts, reels & stories for every platform" },
    { num: "04", title: "Launch & Sell", desc: "Deploy your funnel, run campaigns & watch revenue roll in" },
  ];

  const stats = [
    { value: "10x", label: "Faster Product Creation" },
    { value: "100+", label: "Posts Per Ebook" },
    { value: "6", label: "Platforms Covered" },
    { value: "∞", label: "Niches to Explore" },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-purple-400 to-violet-300 bg-clip-text text-transparent">
              Digital Product AI Empire
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" className="text-gray-400 hover:text-white" onClick={() => navigate("/dashboard")}>
              Sign In
            </Button>
            <Button 
              className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white border-0"
              onClick={() => navigate("/dashboard")}
            >
              Get Started Free
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl" />
        </div>
        <div className="max-w-5xl mx-auto text-center relative">
          <Badge className="mb-6 bg-purple-500/20 text-purple-300 border-purple-500/30 px-4 py-1.5 text-sm">
            <Zap className="w-3.5 h-3.5 mr-1.5 inline" />
            AI-Powered Digital Business Platform
          </Badge>
          <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
            Build Your{" "}
            <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-pink-400 bg-clip-text text-transparent">
              Digital Empire
            </span>{" "}
            with AI
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Research profitable markets, create ebooks & digital products, generate hundreds of social posts, 
            build sales funnels — all with AI. Go from idea to income in hours, not months.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white border-0 px-8 py-6 text-lg font-semibold shadow-2xl shadow-purple-900/50"
              onClick={() => navigate("/dashboard")}
            >
              Start Building Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg" variant="outline"
              className="border-white/10 text-white hover:bg-white/5 px-8 py-6 text-lg"
              onClick={() => navigate("/market-research")}
            >
              <TrendingUp className="mr-2 w-5 h-5" />
              Try Market Research
            </Button>
          </div>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
            {stats.map((s, i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <div className="text-3xl font-black bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">{s.value}</div>
                <div className="text-sm text-gray-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black mb-4">Everything You Need to{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Dominate
              </span>
            </h2>
            <p className="text-gray-400 text-lg">Six AI-powered modules working together as one seamless machine</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="group bg-white/3 rounded-2xl p-6 border border-white/8 hover:border-purple-500/40 transition-all duration-300 hover:bg-white/5 cursor-pointer" onClick={() => navigate("/dashboard")}>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 bg-white/2">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-black mb-4">From Zero to{" "}
              <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">Revenue</span>
              {" "}in 4 Steps
            </h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600/30 to-violet-600/20 border border-purple-500/30 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-black text-purple-400">{s.num}</span>
                </div>
                <h3 className="font-bold mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm">{s.desc}</p>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute translate-x-full -translate-y-8 mt-4">
                    <ArrowRight className="w-5 h-5 text-purple-500/50" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-purple-900/40 to-violet-900/30 rounded-3xl p-12 border border-purple-500/20">
            <Rocket className="w-12 h-12 text-purple-400 mx-auto mb-6" />
            <h2 className="text-4xl font-black mb-4">Ready to Build Your Empire?</h2>
            <p className="text-gray-400 mb-8 text-lg">Join thousands of digital entrepreneurs using AI to build passive income streams</p>
            <Button 
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 text-white border-0 px-10 py-6 text-lg font-bold shadow-2xl shadow-purple-900/50"
              onClick={() => navigate("/dashboard")}
            >
              Launch Your Empire Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center text-gray-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-purple-500" />
          <span className="font-semibold text-gray-400">Digital Product AI Empire</span>
        </div>
        <p>AI-powered digital business platform</p>
      </footer>
    </div>
  );
}
