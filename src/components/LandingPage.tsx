import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  KeyRound,
  Layers,
  Lock,
  Mail,
  Menu,
  Send,
  Share2,
  Sparkles,
  UserCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { TaskFlowLogo } from "./Sidebar";
import { SEO } from "./SEO";

interface LandingPageProps {
  onNavigate: (route: "landing" | "dashboard" | "login" | "signup") => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is TaskFlow?",
      a: "TaskFlow is a clean, minimal personal and collaborative task management dashboard designed to help you organize daily tasks, prioritize effectively, and collaborate seamlessly with peers.",
    },
    {
      q: "Can I assign tasks to another person?",
      a: "Yes! With TaskFlow Connect, you can assign any task to connected collaborators, track their progress in real-time, and view tasks assigned to you or by you.",
    },
    {
      q: "How can I invite someone?",
      a: "You can invite collaborators in two secure ways: by sending a direct email invitation or by generating a cryptographically secure 6-digit invite code with a 10-minute expiry.",
    },
    {
      q: "How does invite-code verification work?",
      a: "When a collaborator generates an invite code, you enter the 6-digit code on your device. The system verifies the code securely before establishing a confirmed active connection.",
    },
    {
      q: "Can I access my tasks on another device?",
      a: "TaskFlow stores data securely with local persistence and multi-tab synchronization. You can also sign in across sessions and view your synced tasks and collaborations.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
      <SEO
        title="Plan smarter, work together, get things done"
        description="TaskFlow is a modern task management and peer collaboration workspace featuring AI-assisted task parsing, Recharts analytics, and secure team connections."
        schema={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "TaskFlow",
          "applicationCategory": "ProductivityApplication",
          "operatingSystem": "All",
          "description": "Modern task management and peer collaboration workspace.",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          }
        }}
      />
      {/* 1. Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate("landing")}>
            <div className="rounded-xl bg-blue-600/20 p-2 border border-blue-500/30">
              <TaskFlowLogo />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-white">TaskFlow</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#preview" className="hover:text-white transition-colors">Preview</a>
            <a href="#why-taskflow" className="hover:text-white transition-colors">About</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate("login")}
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onNavigate("signup")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:from-blue-500 hover:to-indigo-500 transition-all"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-800 bg-slate-900 px-6 py-5 space-y-4">
            <nav className="flex flex-col space-y-3 text-sm font-medium text-slate-300">
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">Features</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">How It Works</a>
              <a href="#preview" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">Preview</a>
              <a href="#why-taskflow" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">About</a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">FAQ</a>
            </nav>
            <div className="pt-4 border-t border-slate-800 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onNavigate("login"); }}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onNavigate("signup"); }}
                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white text-center"
              >
                Get Started Free
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 lg:pt-28 lg:pb-32">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-600/20 via-indigo-600/15 to-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="mx-auto max-w-7xl px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-400 mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            <span>A simpler way to stay organized.</span>
          </div>

          <h1 className="mx-auto max-w-4xl font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1]">
            Plan smarter. Work together. <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">Get things done.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl text-slate-400 leading-relaxed">
            Your tasks, your team and your progress — all in one simple workspace.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate("signup")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl bg-blue-600 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all hover:scale-[1.02]"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-2xl border border-slate-800 bg-slate-900/80 px-8 py-4 text-base font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition-all"
            >
              <span>Explore Dashboard</span>
            </button>
          </div>

          {/* Animated Product Preview Mockup */}
          <div className="mt-16 sm:mt-20 relative mx-auto max-w-5xl rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-6 shadow-2xl shadow-purple-950/20 backdrop-blur-xl">
            <div className="absolute -top-3 left-6 flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left mt-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">Total Tasks</p>
                <p className="font-mono text-2xl font-bold text-white mt-1">12</p>
                <p className="text-[11px] text-emerald-400 mt-1">75% completion rate</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">Assigned to Me</p>
                <p className="font-mono text-2xl font-bold text-blue-400 mt-1">3</p>
                <p className="text-[11px] text-slate-400 mt-1">2 due today</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">Connected Peers</p>
                <p className="font-mono text-2xl font-bold text-purple-400 mt-1">2</p>
                <p className="text-[11px] text-purple-300 mt-1">Active sync</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">Due Today</p>
                <p className="font-mono text-2xl font-bold text-amber-400 mt-1">4</p>
                <p className="text-[11px] text-amber-300 mt-1">On track</p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-4 text-left space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-semibold text-slate-300">Active Tasks Workspace</span>
                <span className="text-xs font-mono text-blue-400">TaskFlow Connect v2.4</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-lg bg-slate-900 p-3 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded border border-blue-500 bg-blue-600 flex items-center justify-center text-white text-xs">✓</div>
                    <span className="text-sm font-medium text-slate-200 line-through">Review Q4 project roadmap and milestones</span>
                  </div>
                  <span className="text-xs font-mono text-emerald-400">Completed</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-slate-900 p-3 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded border border-slate-600 bg-slate-950" />
                    <span className="text-sm font-medium text-slate-200">Complete TypeScript generics practice module</span>
                  </div>
                  <span className="text-xs font-mono text-amber-400">Due Tomorrow</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trust / Value Strip */}
      <section className="border-y border-slate-800 bg-slate-900/50 py-12">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">Simple task management</h3>
            <p className="text-sm text-slate-400">Organize tasks by category, priority, and due dates effortlessly.</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 rounded-2xl bg-purple-600/10 border border-purple-500/20 text-purple-400">
              <Lock className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">Secure invitations</h3>
            <p className="text-sm text-slate-400">Connect safely with collaborators via email or 6-digit invite codes.</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-600/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-white">Shared progress</h3>
            <p className="text-sm text-slate-400">Assign tasks and track mutual completion status across devices in real time.</p>
          </div>
        </div>
      </section>

      {/* 4. Features Section */}
      <section id="features" className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Everything you need to stay on track</h2>
            <p className="mt-4 text-slate-400">Powerful productivity features built for individuals and collaborative teams.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <Layers className="h-6 w-6 text-blue-400" />,
                title: "Personal Task Management",
                desc: "Organize daily tasks with custom titles, rich descriptions, categories, and smart filters.",
              },
              {
                icon: <Share2 className="h-6 w-6 text-indigo-400" />,
                title: "Assign Tasks to Others",
                desc: "Delegate tasks to connected peers with clear priority levels and due dates.",
              },
              {
                icon: <Mail className="h-6 w-6 text-purple-400" />,
                title: "Email Invitations",
                desc: "Send secure verification invitations to collaborators to build your trusted network.",
              },
              {
                icon: <KeyRound className="h-6 w-6 text-emerald-400" />,
                title: "Secure Invite Code Verification",
                desc: "Generate cryptographically secure 6-digit codes with 10-minute expiry for quick connection.",
              },
              {
                icon: <Users className="h-6 w-6 text-amber-400" />,
                title: "Real-Time Shared Progress",
                desc: "Collaborators accept, decline, and complete tasks with instantaneous synchronization.",
              },
              {
                icon: <Clock className="h-6 w-6 text-rose-400" />,
                title: "Task Priorities & Due Dates",
                desc: "Never miss a deadline with due today alerts and high, medium, or low priority sorting.",
              },
            ].map((f, i) => (
              <div
                key={i}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 transition-all hover:border-slate-700 hover:bg-slate-900 hover:-translate-y-1"
              >
                <div className="p-3 rounded-xl bg-slate-800/60 w-fit mb-4">{f.icon}</div>
                <h3 className="font-display text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How It Works */}
      <section id="how-it-works" className="border-y border-slate-800 bg-slate-900/30 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">How TaskFlow Connect Works</h2>
            <p className="mt-4 text-slate-400">Four simple steps to collaborative productivity.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Create your account", desc: "Sign in or create your profile to establish your personal workspace." },
              { step: "02", title: "Invite a collaborator", desc: "Connect with peers using email invitations or secure 6-digit invite codes." },
              { step: "03", title: "Assign a task", desc: "Delegate tasks instantly with clear titles, priorities, and due dates." },
              { step: "04", title: "Track progress", desc: "Collaborate, accept assignments, and watch completion rates soar." },
            ].map((s, i) => (
              <div key={i} className="relative rounded-2xl border border-slate-800 bg-slate-950 p-6">
                <span className="font-mono text-3xl font-bold text-blue-500/40">{s.step}</span>
                <h3 className="font-display text-lg font-bold text-white mt-4">{s.title}</h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Product Preview */}
      <section id="preview" className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Experience the Workspace</h2>
          <p className="mt-4 text-slate-400 max-w-2xl mx-auto">
            Clean typography, intuitive navigation, and lightning-fast organization.
          </p>

          <div className="mt-12 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-xs font-mono text-slate-400">taskflow.app/dashboard</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">Personal Tasks</p>
                <p className="text-sm font-semibold text-white mt-1">4 Pending · 2 Completed</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">Assigned to Me</p>
                <p className="text-sm font-semibold text-blue-400 mt-1">Review Q4 Roadmap</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <p className="text-xs text-slate-400">Connected Peers</p>
                <p className="text-sm font-semibold text-purple-400 mt-1">Taylor Smith (Active)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Why TaskFlow */}
      <section id="why-taskflow" className="border-t border-slate-800 bg-slate-900/50 py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Less confusion. Better collaboration. Clearer progress.
          </h2>
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8">
              <h3 className="font-display text-lg font-bold text-white">Zero Clutter</h3>
              <p className="mt-2 text-sm text-slate-400">Designed with single-elevation depth and disciplined neutral palettes to eliminate visual fatigue.</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8">
              <h3 className="font-display text-lg font-bold text-white">Instant Sync</h3>
              <p className="mt-2 text-sm text-slate-400">Changes made to tasks and assignments reflect instantly across your browser workspace.</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-8">
              <h3 className="font-display text-lg font-bold text-white">Built for Focus</h3>
              <p className="mt-2 text-sm text-slate-400">Quick capture natural language parsing lets you log thoughts without interrupting your workflow.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="py-24 lg:py-32">
        <div className="mx-auto max-w-4xl px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Frequently Asked Questions</h2>
            <p className="mt-4 text-slate-400">Everything you need to know about TaskFlow and TaskFlow Connect.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={index} className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="flex w-full items-center justify-between p-6 text-left text-base font-semibold text-white hover:text-blue-400"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm text-slate-400 leading-relaxed border-t border-slate-800/60 pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="relative overflow-hidden border-t border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 py-24 text-center">
        <div className="absolute inset-0 bg-blue-600/10 blur-[150px] pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-4xl px-6">
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Ready to get things moving?
          </h2>
          <p className="mt-4 text-lg text-slate-400 max-w-xl mx-auto">
            Bring your tasks and collaborators into one organized workspace.
          </p>
          <div className="mt-10">
            <button
              type="button"
              onClick={() => onNavigate("signup")}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-blue-600 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all hover:scale-102"
            >
              <span>Get Started Free</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <TaskFlowLogo />
            <span className="font-display text-lg font-bold text-white">TaskFlow</span>
          </div>

          <div className="flex items-center gap-8 text-sm text-slate-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            <button type="button" onClick={() => onNavigate("login")} className="hover:text-white transition-colors">Login</button>
            <button type="button" onClick={() => onNavigate("dashboard")} className="hover:text-white transition-colors">Dashboard</button>
          </div>

          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} TaskFlow. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
