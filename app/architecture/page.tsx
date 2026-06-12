'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Layers, ShieldAlert, Cpu, ArrowRight, HelpCircle, FileText } from 'lucide-react';
import BytecodeSandbox from '../components/BytecodeSandbox';

export default function ArchitecturePage() {
  // Log architecture progress
  useEffect(() => {
    const logProgress = async () => {
      const uuid = localStorage.getItem('mc_modding_user_uuid');
      if (uuid) {
        try {
          const res = await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'log_progress',
              userUuid: uuid,
              stepId: 'architecture',
            }),
          });
          if (res.ok) {
            window.dispatchEvent(new Event('progressUpdated'));
          }
        } catch (err) {
          console.error('Failed to log architecture progress:', err);
        }
      }
    };

    logProgress();
  }, []);

  return (
    <div className="flex flex-col gap-8 py-4 md:py-6 animate-fadeIn">
      {/* Title Header */}
      <div className="border-b border-white/5 pb-4">
        <span className="text-[9px] font-mono font-bold tracking-widest text-primary uppercase">
          Module 1
        </span>
        <h1 className="font-syne font-extrabold text-xl sm:text-2xl md:text-3xl text-white mt-0.5">
          JVM & Bytecode Architecture
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed max-w-3xl">
          Minecraft runs on the Java Virtual Machine (JVM). To compile and run modifications on a closed-source, obfuscated engine, mod developers utilize mapping tables and bytecode injectors.
        </p>
      </div>

      {/* Grid: Mappings & Deobfuscation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        <div className="space-y-3">
          <h2 className="font-syne font-bold text-lg text-white flex items-center gap-2">
            <span className="w-5.5 h-5.5 bg-primary/10 border border-primary/20 text-primary rounded flex items-center justify-center font-mono text-xs">1</span>
            Obfuscation Mappings
          </h2>
          <p className="text-xs text-gray-400 leading-relaxed">
            Mojang compilation obfuscates the official client and server JAR files using tools like ProGuard to protect proprietary code and reduce file size. Classes, fields, and methods are renamed to random, short letter sequences (e.g., class <code className="text-red-400 font-mono">g</code>, field <code className="text-red-400 font-mono">h</code>).
          </p>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            To write readable code, developers require <strong>mappings</strong>—translation dictionaries that associate obfuscated names with human-readable equivalents. When you compile your mod, it is translated back into the obfuscated names the vanilla game expects.
          </p>

          <div className="p-4 rounded-xl bg-white/3 border border-white/5">
            <h3 className="text-xs font-semibold text-white font-mono mb-2">Major Mapping Types:</h3>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>
                <strong className="text-primary font-mono">Mojmap:</strong> Official mappings released by Mojang starting with Minecraft 1.14.7. Increasingly the standard for modern loaders.
              </li>
              <li>
                <strong className="text-secondary font-mono">Yarn:</strong> Completely open-source, community-governed mappings developed by the Fabric project, known for rich variable naming.
              </li>
              <li>
                <strong className="text-purple-400 font-mono">MCP (Mod Coder Pack):</strong> The historic mappings project that enabled early Minecraft modding (Forge).
              </li>
            </ul>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-syne font-bold text-lg text-white flex items-center gap-2">
            <span className="w-5.5 h-5.5 bg-secondary/10 border border-secondary/20 text-secondary rounded flex items-center justify-center font-mono text-xs">2</span>
            Bytecode Injection (Mixins)
          </h2>
          <p className="text-xs text-gray-400 leading-relaxed">
            Historically, modding required direct edits to the game&apos;s JAR files, leading to major mod conflicts. Today, the community utilizes the <strong>Sponge Mixin framework</strong> to alter bytecode dynamically during the JVM class-loading phase.
          </p>
          <p className="text-xs text-gray-400 leading-relaxed">
            A Mixin is a specialized class containing annotation decorators (e.g. <code className="text-secondary font-mono">@Inject</code>, <code className="text-secondary font-mono">@Redirect</code>, <code className="text-secondary font-mono">@ModifyVariable</code>). During game startup, the class loader intercepts target vanilla classes, compiles in the Mixin code, and outputs a modified version to memory.
          </p>

          <div className="p-4 rounded-xl bg-white/3 border border-white/5">
            <h3 className="text-xs font-semibold text-white font-mono mb-2">Access Wideners vs Transformers:</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Java enforces visibility rules (private, protected). Since vanilla methods are often private, loaders use **Access Wideners** (Fabric) or **Access Transformers** (Forge/NeoForge) to modify class headers before runtime, changing private visibility flags to public.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Sandbox */}
      <section className="mt-2">
        <div className="mb-3">
          <h2 className="font-syne font-bold text-lg text-white">Interactive Remapping Visualizer</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            See translation in action. Choose a mapping style to inspect the remapped code.
          </p>
        </div>
        <BytecodeSandbox />
      </section>

      {/* Learning Path Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 p-6 rounded-2xl bg-white/3 border border-white/5">
        <div>
          <h4 className="font-syne font-bold text-white text-base">Finished Module 1?</h4>
          <p className="text-xs text-gray-400 mt-1">Move forward to compare mod loader specs and event systems.</p>
        </div>
        <Link
          href="/loaders"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-secondary text-dark-bg font-syne font-extrabold text-xs hover:bg-secondary/95 transition-all shadow-[0_0_15px_rgba(242,153,74,0.3)] hover:scale-105 cursor-pointer font-semibold"
        >
          Explore Mod Loaders <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
