'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Cpu, ArrowRight, Table, Server, RefreshCw } from 'lucide-react';
import LoaderSelector from '../components/LoaderSelector';

export default function LoadersPage() {
  // Log loaders progress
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
              stepId: 'loaders',
            }),
          });
          if (res.ok) {
            window.dispatchEvent(new Event('progressUpdated'));
          }
        } catch (err) {
          console.error('Failed to log loaders progress:', err);
        }
      }
    };

    logProgress();
  }, []);

  return (
    <div className="flex flex-col gap-8 py-4 md:py-6 animate-fadeIn">
      {/* Title Header */}
      <div className="border-b border-white/5 pb-4">
        <span className="text-[9px] font-mono font-bold tracking-widest text-secondary uppercase">
          Module 2
        </span>
        <h1 className="font-syne font-extrabold text-xl sm:text-2xl md:text-3xl text-white mt-0.5">
          Mod Loaders Engine
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed max-w-3xl">
          Mod loaders inject your compiled Java code into Minecraft, handle dependencies, expose registry hooks, and resolve conflicts between different mods.
        </p>
      </div>

      {/* Selector Tool */}
      <section>
        <div className="mb-3 text-center md:text-left">
          <h2 className="font-syne font-bold text-lg text-white">Find Your Loader Match</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Answer the questionnaire to evaluate the ideal loader setup for your project.
          </p>
        </div>
        <LoaderSelector />
      </section>

      {/* Comparison Matrix Table */}
      <section className="rounded-2xl glass-panel p-6 shadow-2xl border border-white/5 overflow-hidden">
        <div className="flex items-center gap-2 mb-6 pb-2 border-b border-white/5">
          <Table className="w-5 h-5 text-primary" />
          <h3 className="font-syne font-bold text-lg text-white">Technical Loader Comparison</h3>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs sm:text-sm text-gray-300 min-w-[600px]">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 font-mono font-semibold uppercase text-[11px]">
                <th className="py-3 px-4">Feature</th>
                <th className="py-3 px-4 text-primary">Fabric</th>
                <th className="py-3 px-4 text-secondary">NeoForge (Modern)</th>
                <th className="py-3 px-4 text-purple-400">Forge (Legacy)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Ecosystem Design</td>
                <td className="py-4 px-4">Minimalist & modular. Heavy focus on vanilla stability.</td>
                <td className="py-4 px-4">All-inclusive. Extensive API helpers and events system.</td>
                <td className="py-4 px-4">Heavyweight. Historic monolithic structure.</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Performance / FPS</td>
                <td className="py-4 px-4 text-emerald-400">Excellent. Very low memory overhead.</td>
                <td className="py-4 px-4 text-yellow-400">Balanced. Highly optimized in modern versions.</td>
                <td className="py-4 px-4 text-red-400 font-semibold">Heavy. Higher RAM and CPU usage.</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Startup Load Times</td>
                <td className="py-4 px-4 text-emerald-400 font-semibold">Fast (typically &lt; 5s)</td>
                <td className="py-4 px-4">Moderate (typically 10-20s)</td>
                <td className="py-4 px-4 text-red-400">Slow (can exceed 1 minute)</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Version Portability</td>
                <td className="py-4 px-4">Very fast updates. Simplifies backporting.</td>
                <td className="py-4 px-4">Faster updates due to active community rewrites.</td>
                <td className="py-4 px-4">Extremely slow to compile updates for new releases.</td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-white">Conflict Resolution</td>
                <td className="py-4 px-4">Relies on Mixin injection. Prone to overlap bugs.</td>
                <td className="py-4 px-4">Pre-defined Event Handlers prevent bytecode collisions.</td>
                <td className="py-4 px-4">Relies on Event buses, but has registry limitations.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Spigot / Paper / Velocity Server note */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 rounded-2xl glass-panel p-6 border border-white/5 flex flex-col justify-center">
          <h4 className="font-syne font-bold text-white text-base flex items-center gap-1.5 mb-2">
            <Server className="w-4 h-4 text-primary" /> What about Server-Only Environments?
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            If you want to host a multiplayer server and create custom game modes (e.g. survival ranks, faction claims, mini-games) that vanilla players can join without downloading any client-side mods, you use server loaders like **Paper** or **Spigot**. They compile plugins against the Spigot/Bukkit API and optimize game-tick networking.
          </p>
        </div>

        <div className="rounded-2xl bg-white/3 border border-white/5 p-6 flex flex-col justify-between">
          <div>
            <h5 className="font-syne font-bold text-white text-sm mb-2">Version Note (2026)</h5>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              **NeoForge** has fully split from the original Forge starting in Minecraft 1.20.2. It is governed by a decentralized group of developers who rewrote legacy components to use modern Java features and cleaner Gradle build tools.
            </p>
          </div>
        </div>
      </section>

      {/* Learning Path Navigation */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 p-6 rounded-2xl bg-white/3 border border-white/5">
        <div>
          <h4 className="font-syne font-bold text-white text-base">Finished Module 2?</h4>
          <p className="text-xs text-gray-400 mt-1">Ready to write code? Step into the step-by-step developer tutorial.</p>
        </div>
        <Link
          href="/workflow"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-600 text-white font-syne font-extrabold text-xs transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:scale-105 cursor-pointer font-semibold"
        >
          View Workflow Guide <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
