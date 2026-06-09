import { useState } from "react";
import Layout from "./Layout";
import {
  Settings, User, Bell, Palette, Zap, Shield,
  ChevronRight, Check, Sparkles, Save, Globe,
  CreditCard, LogOut, Moon, Sun, Volume2, Mail,
  Instagram, Twitter, Facebook
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const SettingSection = ({ icon: Icon, title, children, color = "text-purple-400" }) => (
  <div className="bg-white/3 rounded-2xl p-6 border border-white/8">
    <div className="flex items-center gap-3 mb-6">
      <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <h2 className="font-bold text-lg">{title}</h2>
    </div>
    {children}
  </div>
);

const Toggle = ({ label, desc, value, onChange }) => (
  <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
    <div>
      <p className="text-sm font-medium">{label}</p>
      {desc && <p className="text-xs text-gray-500 mt-0.5">{desc}</p>}
    </div>
    <button
      onClick={() => onChange(!value)}
      className={`w-11 h-6 rounded-full transition-all duration-200 relative ${value ? "bg-purple-600" : "bg-white/10"}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200 ${value ? "left-5" : "left-0.5"}`} />
    </button>
  </div>
);

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({ name: "", email: "", business: "", niche: "" });
  const [notifications, setNotifications] = useState({
    email_sales: true, email_leads: true, email_content: false,
    push_sales: true, push_leads: false, weekly_report: true
  });
  const [aiPrefs, setAiPrefs] = useState({
    auto_research: false, auto_content: false, bulk_mode: true,
    writing_style: "Professional yet conversational",
    default_platform: "instagram"
  });

  const saveSettings = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const platforms = [
    { id: "instagram", label: "Instagram", icon: "📸", connected: false },
    { id: "tiktok", label: "TikTok", icon: "🎵", connected: false },
    { id: "snapchat", label: "Snapchat", icon: "👻", connected: false },
    { id: "x", label: "X / Twitter", icon: "𝕏", connected: false },
    { id: "facebook", label: "Facebook", icon: "📘", connected: false },
    { id: "email", label: "Email Marketing", icon: "📧", connected: false },
  ];

  const planFeatures = [
    "Unlimited Market Research",
    "Unlimited Ebook Generation",
    "100+ Content Pieces / Ebook",
    "Full Funnel Builder",
    "AI Sales Assistant",
    "Analytics Dashboard",
    "6 Platform Integrations",
  ];

  return (
    <Layout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-black mb-1">Settings</h1>
          <p className="text-gray-400">Manage your account, AI preferences & platform connections</p>
        </div>

        <div className="space-y-6">
          {/* Profile */}
          <SettingSection icon={User} title="Profile" color="text-blue-400">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Full Name</label>
                <Input
                  placeholder="Your name"
                  value={profile.name}
                  onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Email</label>
                <Input
                  placeholder="your@email.com"
                  value={profile.email}
                  onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Business Name</label>
                <Input
                  placeholder="Your brand name"
                  value={profile.business}
                  onChange={e => setProfile(p => ({ ...p, business: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Primary Niche</label>
                <Input
                  placeholder="e.g. Personal Finance, AI Tools"
                  value={profile.niche}
                  onChange={e => setProfile(p => ({ ...p, niche: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600"
                />
              </div>
            </div>
          </SettingSection>

          {/* AI Preferences */}
          <SettingSection icon={Sparkles} title="AI Preferences" color="text-purple-400">
            <div className="mb-4 space-y-0">
              <Toggle
                label="Auto-Research Mode"
                desc="AI automatically suggests niches based on market trends"
                value={aiPrefs.auto_research}
                onChange={v => setAiPrefs(p => ({ ...p, auto_research: v }))}
              />
              <Toggle
                label="Auto-Content Generation"
                desc="Automatically generate content when ebook is completed"
                value={aiPrefs.auto_content}
                onChange={v => setAiPrefs(p => ({ ...p, auto_content: v }))}
              />
              <Toggle
                label="Bulk Mode by Default"
                desc="Generate multiple content pieces at once"
                value={aiPrefs.bulk_mode}
                onChange={v => setAiPrefs(p => ({ ...p, bulk_mode: v }))}
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Default Writing Style</label>
                <Input
                  value={aiPrefs.writing_style}
                  onChange={e => setAiPrefs(p => ({ ...p, writing_style: e.target.value }))}
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-2 block">Default Platform</label>
                <select
                  value={aiPrefs.default_platform}
                  onChange={e => setAiPrefs(p => ({ ...p, default_platform: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-lg px-3 py-2 text-sm outline-none"
                >
                  {["instagram", "tiktok", "snapchat", "x", "facebook", "email"].map(p => (
                    <option key={p} value={p} className="bg-gray-900">{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
          </SettingSection>

          {/* Platform Connections */}
          <SettingSection icon={Globe} title="Platform Connections" color="text-green-400">
            <div className="space-y-3">
              {platforms.map((p, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-white/3 rounded-xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{p.icon}</span>
                    <div>
                      <p className="text-sm font-semibold">{p.label}</p>
                      <p className="text-xs text-gray-500">{p.connected ? "Connected" : "Not connected"}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={p.connected ? "outline" : "default"}
                    className={p.connected
                      ? "border-green-500/30 text-green-400 bg-green-500/10 hover:bg-green-500/20 text-xs"
                      : "bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 text-xs"
                    }
                  >
                    {p.connected ? <><Check className="w-3 h-3 mr-1" /> Connected</> : "Connect"}
                  </Button>
                </div>
              ))}
            </div>
          </SettingSection>

          {/* Notifications */}
          <SettingSection icon={Bell} title="Notifications" color="text-yellow-400">
            <Toggle label="Email: New Sales" desc="Get notified when a sale is made" value={notifications.email_sales} onChange={v => setNotifications(n => ({ ...n, email_sales: v }))} />
            <Toggle label="Email: New Leads" desc="Get notified when a new lead signs up" value={notifications.email_leads} onChange={v => setNotifications(n => ({ ...n, email_leads: v }))} />
            <Toggle label="Email: Content Ready" desc="Get notified when AI content is generated" value={notifications.email_content} onChange={v => setNotifications(n => ({ ...n, email_content: v }))} />
            <Toggle label="Weekly Performance Report" desc="Summary of revenue, leads & content" value={notifications.weekly_report} onChange={v => setNotifications(n => ({ ...n, weekly_report: v }))} />
          </SettingSection>

          {/* Plan */}
          <SettingSection icon={CreditCard} title="Your Plan" color="text-pink-400">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-bold text-lg">AI Empire Pro</p>
                <p className="text-sm text-gray-400">All features included</p>
              </div>
              <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 px-3 py-1">Active</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {planFeatures.map((f, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-300">
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
                  {f}
                </div>
              ))}
            </div>
          </SettingSection>

          {/* Save */}
          <div className="flex justify-end">
            <Button
              onClick={saveSettings}
              className="bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 border-0 px-8"
            >
              {saved ? <><Check className="w-4 h-4 mr-2" /> Saved!</> : <><Save className="w-4 h-4 mr-2" /> Save Settings</>}
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
