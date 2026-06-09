import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, TrendingUp, Package, BookOpen, 
  Share2, Target, BarChart3, Settings, Sparkles, 
  Menu, X, ChevronRight, Zap, LogOut, MessageSquare
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/market-research", icon: TrendingUp, label: "Market Research" },
  { path: "/product-builder", icon: Package, label: "Product Builder" },
  { path: "/ebook-generator", icon: BookOpen, label: "Ebook Generator" },
  { path: "/content-studio", icon: Share2, label: "Content Studio" },
  { path: "/funnel-builder", icon: Target, label: "Funnel Builder" },
  { path: "/sales-assistant", icon: MessageSquare, label: "Sales Assistant" },
  { path: "/analytics", icon: BarChart3, label: "Analytics" },
  { path: "/settings", icon: Settings, label: "Settings" },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? "w-64" : "w-16"} transition-all duration-300 bg-[#0D0D15] border-r border-white/5 flex flex-col h-screen sticky top-0 flex-shrink-0`}>
        {/* Logo */}
        <div className="p-4 flex items-center gap-3 border-b border-white/5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-purple-900/50">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <div className="font-bold text-sm bg-gradient-to-r from-purple-400 to-violet-300 bg-clip-text text-transparent leading-tight">
                Digital Product
              </div>
              <div className="font-black text-xs text-purple-300/60 tracking-wider">AI EMPIRE</div>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto text-gray-500 hover:text-white w-7 h-7 flex-shrink-0"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </Button>
        </div>

        {/* AI Badge */}
        {sidebarOpen && (
          <div className="mx-3 mt-3 bg-gradient-to-r from-purple-500/10 to-violet-500/10 border border-purple-500/20 rounded-lg px-3 py-2 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            <span className="text-xs text-purple-300 font-medium">AI Powered Platform</span>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto mt-2">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group relative
                  ${active
                    ? "bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-sm" 
                    : "text-gray-500 hover:text-gray-200 hover:bg-white/5 border border-transparent"
                  }`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 transition-colors ${active ? "text-purple-400" : "group-hover:text-gray-300"}`} />
                {sidebarOpen && (
                  <>
                    <span className="text-sm font-medium flex-1 truncate">{item.label}</span>
                    {active && <ChevronRight className="w-3.5 h-3.5 text-purple-400/60 flex-shrink-0" />}
                  </>
                )}
                {/* Tooltip on collapsed */}
                {!sidebarOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 rounded-lg text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 border border-white/10">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-white/5">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-500 hover:text-gray-200 hover:bg-white/5 w-full transition-all border border-transparent"
            title={!sidebarOpen ? "Back to Home" : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">Back to Home</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto min-h-screen">
        {children}
      </main>
    </div>
  );
}
