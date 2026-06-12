'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, Layers, Cpu, Settings, Trophy, ChevronRight, Play } from 'lucide-react';

export default function Home() {
  // Log welcome progress and trigger header update
  useEffect(() => {
    let uuid = localStorage.getItem('mc_modding_user_uuid');
    if (!uuid) {
      uuid = crypto.randomUUID();
      localStorage.setItem('mc_modding_user_uuid', uuid);
    }

    const logWelcome = async () => {
      try {
        const res = await fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'log_progress',
            userUuid: uuid,
            stepId: 'welcome',
          }),
        });
        if (res.ok) {
          // Fire event to tell Header to update
          window.dispatchEvent(new Event('progressUpdated'));
        }
      } catch (err) {
        console.error('Failed to log welcome progress:', err);
      }
    };

    logWelcome();
  }, []);

  const sections = [
    {
      title: 'Bytecode & Architecture',
      description: 'Understand how Minecraft is obfuscated by Mojang, how Yarn and Mojmap translation dictionaries map code, and how Sponge Mixin intercepts class bytecode at runtime.',
      href: '/architecture',
      icon: Layers,
      color: 'text-primary border-primary/20 hover:border-primary/50',
      badge: 'JVM Internals'
    },
    {
      title: 'Mod Loaders Engine',
      description: 'Analyze the differences between the lightweight Fabric loader, the modern NeoForge community standard, and legacy Forge loaders. Includes our interactive selector tool.',
      href: '/loaders',
      icon: Cpu,
      color: 'text-secondary border-secondary/20 hover:border-secondary/50',
      badge: 'Loader Spec'
    },
    {
      title: 'Developer Workflow',
      description: 'Go step-by-step from installing JDK 21 and configuring Gradle dependencies, to writing and registering your first mod block, compiling, and testing.',
      href: '/workflow',
      icon: Settings,
      color: 'text-purple-400 border-purple-400/20 hover:border-purple-400/50',
      badge: 'Guide & Code'
    },
    {
      title: 'Quiz Checkpoint',
      description: 'Put your modding knowledge to the test. Correctly answer technical questions on class visibility, lifecycles, and remapping to unlock custom achievements.',
      href: '/quiz',
      icon: Trophy,
      color: 'text-emerald-400 border-emerald-400/20 hover:border-emerald-400/50',
      badge: 'Assessment'
    }
  ];

  return (
    <div className="flex flex-col gap-12 py-4 md:py-8">
      {/* Hero Section */}
      <section className="text-center relative max-w-3xl mx-auto flex flex-col items-center">
        {/* Glow backdrop */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-primary/10 rounded-full blur-[90px] pointer-events-none select-none"></div>

        <span className="text-[10px] font-mono tracking-widest text-primary font-bold uppercase bg-primary/5 px-3 py-1 rounded-full border border-primary/10 mb-3 animate-pulse">
          Educational Developer Portal
        </span>
        
        <h1 className="font-syne font-extrabold text-3xl sm:text-4xl md:text-5xl text-white tracking-tight leading-[1.2] mb-4">
          Deconstruct the Architecture of <span className="bg-gradient-to-r from-primary via-secondary to-purple-400 bg-clip-text text-transparent">Minecraft Modding</span>
        </h1>
        
        <p className="text-xs sm:text-sm md:text-base text-gray-400 leading-relaxed max-w-2xl mb-6">
          Minecraft modding is built on a complex pipeline of deobfuscation mappings, bytecode transformations, and runtime hooks. Explore the engineering behind loaders, learn how to compile custom mods, and test your skills.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <Link
            href="/architecture"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-dark-bg font-syne font-extrabold text-xs hover:bg-primary/95 transition-all shadow-[0_0_15px_rgba(0,242,254,0.25)] hover:scale-[1.02] cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-dark-bg" /> Start Learning Path
          </Link>
          <Link
            href="/quiz"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/8 text-white font-syne font-extrabold text-xs transition-all border border-white/5 hover:border-white/10 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-secondary" /> Quiz Checkpoint
          </Link>
        </div>
      </section>

      {/* Core Modules Bento Grid */}
      <section className="flex flex-col gap-4">
        <div className="text-center md:text-left mb-2">
          <h2 className="font-syne font-extrabold text-xl md:text-2xl text-white">Core Modules</h2>
          <p className="text-xs text-gray-400 mt-0.5">Select a learning portal to dive into the technical details.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <div 
                key={idx}
                className={`group rounded-xl glass-panel p-5 md:p-6 flex flex-col justify-between transition-all duration-300 hover:scale-[1.005] hover:bg-white/5 glow-card border ${sec.color}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[9px] font-mono font-bold tracking-widest text-gray-500 uppercase">
                      {sec.badge}
                    </span>
                    <div className="p-2 bg-white/3 rounded-lg border border-white/5 group-hover:scale-105 transition-transform">
                      <Icon className="w-4 h-4 text-inherit" />
                    </div>
                  </div>
                  <h3 className="font-syne font-bold text-lg text-white mb-1">
                    {sec.title}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed mb-4">
                    {sec.description}
                  </p>
                </div>
                <Link
                  href={sec.href}
                  className="flex items-center gap-1 text-[11px] font-semibold text-white hover:text-primary transition-colors cursor-pointer w-fit group/link mt-auto"
                >
                  <span>Explore Module</span>
                  <ChevronRight className="w-3 h-3 group-hover/link:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Minecraft Modding? (Brief Architectural summary) */}
      <section className="rounded-xl glass-panel p-6 md:p-8 border border-white/5 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-secondary/5 rounded-full blur-[60px] pointer-events-none"></div>
        <div className="max-w-3xl">
          <span className="text-[9px] font-mono font-bold tracking-widest text-secondary uppercase">System Design</span>
          <h2 className="font-syne font-bold text-lg md:text-xl text-white mt-0.5 mb-3">The Challenge of an Obfuscated Runtime</h2>
          <p className="text-xs text-gray-400 leading-relaxed mb-3">
            Unlike standard software where developers build against open APIs and source code, Minecraft modding requires editing a proprietary, closed-source Java game engine compiled with obfuscated names. 
          </p>
          <p className="text-xs text-gray-400 leading-relaxed">
            To make this possible, mod loaders hook into the Java Virtual Machine (JVM) Class Loader at boot, apply community remapping tables, and rewrite class bytecode in memory before the game starts. It is an impressive feat of systems engineering and dynamic bytecode manipulation.
          </p>
        </div>
      </section>
    </div>
  );
}
