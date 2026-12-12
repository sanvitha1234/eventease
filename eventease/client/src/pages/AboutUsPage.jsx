import { motion } from 'framer-motion';
import {
  Sparkles,
  Target,
  Eye,
  Code2,
  Database,
  Server,
  Atom,
  Cpu,
  User,
  Hash,
  BookOpen,
  Layers,
} from 'lucide-react';

export default function AboutUsPage() {
  const techStack = [
    { name: 'MongoDB', role: 'NoSQL Database', icon: Database, color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
    { name: 'Express.js', role: 'Backend REST API', icon: Server, color: 'text-slate-200 bg-slate-500/15 border-slate-400/30' },
    { name: 'React.js', role: 'Interactive Frontend', icon: Atom, color: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30' },
    { name: 'Node.js', role: 'Server Runtime', icon: Cpu, color: 'text-lime-400 bg-lime-500/15 border-lime-500/30' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-3xl mx-auto space-y-4"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs font-semibold text-violet-200">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          About EventEase
        </div>
        <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white">
          Connecting People with <span className="gradient-text">Memorable Experiences</span>
        </h1>
        <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
          EventEase is a smart event management and booking platform designed to make discovering, organizing and attending events easier. Our goal is to connect people with exciting experiences through a simple, secure and user-friendly platform.
        </p>
      </motion.div>

      {/* Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-3xl p-8 space-y-4 border border-violet-500/20">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600/30 to-blue-600/30 border border-violet-400/30 flex items-center justify-center text-violet-300">
            <Target className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white">Our Mission</h2>
          <p className="text-slate-300 leading-relaxed">
            To make event discovery and booking simple, accessible and enjoyable for everyone.
          </p>
        </div>

        <div className="glass-card rounded-3xl p-8 space-y-4 border border-cyan-500/20">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600/30 to-cyan-500/30 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
            <Eye className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white">Our Vision</h2>
          <p className="text-slate-300 leading-relaxed">
            To become a convenient digital platform for discovering and managing memorable events.
          </p>
        </div>
      </div>

      {/* Meet the Developer Section */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Creator Profile</p>
          <h2 className="font-display font-bold text-3xl text-white">Meet the Developer</h2>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-10 border border-violet-500/25 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-64 h-64 bg-violet-600/15 blur-[90px] rounded-full pointer-events-none" />
          <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-blue-600/15 blur-[90px] rounded-full pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Developer Avatar Monogram & Identity */}
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-4 p-6 rounded-2xl bg-slate-950/60 border border-white/10">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-500 flex items-center justify-center shadow-xl shadow-violet-600/30">
                <Code2 className="w-12 h-12 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-2xl text-white">Sanvitha M</h3>
                <p className="text-sm font-medium text-cyan-300 mt-1">
                  Computer Science and Engineering
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-200 border border-violet-500/30">
                USN: 1AT24CS190
              </span>
            </div>

            {/* Developer Details & Introduction */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <h3 className="font-display font-bold text-xl text-white">Developer Introduction</h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Sanvitha M designed and developed EventEase as a full-stack web application focused on modern user experience, secure role-based authentication, real-time seat management, UPI demo checkout verification, and digital QR ticket generation.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 flex items-start gap-3">
                  <User className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Name</p>
                    <p className="font-semibold text-white">Sanvitha M</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 flex items-start gap-3">
                  <Hash className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">USN</p>
                    <p className="font-semibold text-white">1AT24CS190</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 flex items-start gap-3">
                  <BookOpen className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Department</p>
                    <p className="font-semibold text-white">Computer Science and Engineering</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 flex items-start gap-3">
                  <Layers className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-400">Technology</p>
                    <p className="font-semibold text-white">MERN Stack (MongoDB, Express.js, React.js, Node.js)</p>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/60 border border-white/10">
                <p className="text-xs text-slate-400">Project</p>
                <p className="font-semibold text-white text-sm sm:text-base">
                  EventEase – Smart Event Management &amp; Booking System
                </p>
              </div>
            </div>
          </div>

          {/* Technology Icons */}
          <div className="relative z-10 mt-8 pt-8 border-t border-white/10">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4 text-center">
              Core MERN Technology Stack
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {techStack.map((tech) => {
                const Icon = tech.icon;
                return (
                  <div
                    key={tech.name}
                    className={`rounded-2xl p-4 border flex items-center gap-3 ${tech.color}`}
                  >
                    <Icon className="w-6 h-6 shrink-0" />
                    <div>
                      <p className="font-display font-bold text-sm text-white">{tech.name}</p>
                      <p className="text-[11px] text-slate-300">{tech.role}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
