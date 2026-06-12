'use client';

import { useState } from 'react';
import { HelpCircle, ChevronRight, RotateCcw, Cpu, CheckCircle } from 'lucide-react';

interface Question {
  id: number;
  text: string;
  options: {
    text: string;
    scores: Record<string, number>;
  }[];
}

export default function LoaderSelector() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({
    fabric: 0,
    neoforge: 0,
    forge: 0,
    server: 0,
  });

  const questions: Question[] = [
    {
      id: 1,
      text: 'What is your primary goal for modding?',
      options: [
        {
          text: 'Lightweight client-side tweaks, optimization mods, or playing with maximum FPS.',
          scores: { fabric: 4, neoforge: 1, forge: 0, server: 0 }
        },
        {
          text: 'Large, complex content modpacks (magic systems, tech grids, dimensions, custom rendering).',
          scores: { fabric: 1, neoforge: 4, forge: 3, server: 0 }
        },
        {
          text: 'Creating server-only administrative plugins, mini-games, or hosting a multiplayer vanilla-compatible server.',
          scores: { fabric: 0, neoforge: 0, forge: 0, server: 5 }
        }
      ]
    },
    {
      id: 2,
      text: 'Which Minecraft version support strategy do you prefer?',
      options: [
        {
          text: 'Playing/modding on the absolute latest version immediately after Mojang drops an update.',
          scores: { fabric: 5, neoforge: 2, forge: 0, server: 1 }
        },
        {
          text: 'Using highly stable, widely established historical versions (e.g. 1.20.1, 1.18.2).',
          scores: { fabric: 2, neoforge: 4, forge: 4, server: 2 }
        },
        {
          text: 'Creating mods for legacy versions of the game (e.g. 1.12.2, 1.7.10).',
          scores: { fabric: 0, neoforge: 0, forge: 5, server: 0 }
        }
      ]
    },
    {
      id: 3,
      text: 'What is your development philosophy / API preference?',
      options: [
        {
          text: 'A clean, lightweight environment where I write custom Mixins and control dependencies manually.',
          scores: { fabric: 5, neoforge: 1, forge: 0, server: 1 }
        },
        {
          text: 'A massive, feature-rich API package with pre-built event buses, fluid configurations, and robust registry helpers.',
          scores: { fabric: 1, neoforge: 5, forge: 4, server: 1 }
        },
        {
          text: 'Minimal coding required, utilizing pre-built server APIs and events (e.g., player join, command handling).',
          scores: { fabric: 0, neoforge: 1, forge: 1, server: 5 }
        }
      ]
    },
    {
      id: 4,
      text: 'What style of community and licensing do you support?',
      options: [
        {
          text: 'Strict open-source governance and decentralized, rapid updates.',
          scores: { fabric: 4, neoforge: 5, forge: 0, server: 4 }
        },
        {
          text: 'Centralized, long-running systems where backward compatibility is prioritized above structural changes.',
          scores: { fabric: 1, neoforge: 1, forge: 5, server: 1 }
        }
      ]
    }
  ];

  const handleAnswer = (optionScores: Record<string, number>) => {
    const newScores = { ...scores };
    Object.keys(optionScores).forEach((key) => {
      newScores[key] = (newScores[key] || 0) + optionScores[key];
    });
    setScores(newScores);
    setStep(step + 1);
  };

  const handleReset = () => {
    setStep(0);
    setScores({ fabric: 0, neoforge: 0, forge: 0, server: 0 });
  };

  const getRecommendation = () => {
    const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
    const top = sorted[0][0];

    switch (top) {
      case 'fabric':
        return {
          title: 'Fabric Loader',
          desc: 'Fabric is the best match for your project! It is a lightweight, modular, and extremely fast mod loader. It updates rapidly on new releases and is highly popular for client-side optimizations (Sodium, Iris) and modern utility mods.',
          color: 'text-primary border-primary/30 bg-primary/5',
          glow: 'shadow-[0_0_20px_rgba(0,242,254,0.15)]',
          points: [
            'Extremely lightweight with fast startup times.',
            'First to update whenever a new Minecraft version is released.',
            'Uses Access Wideners and sponge Mixins for powerful bytecode manipulation.'
          ]
        };
      case 'neoforge':
        return {
          title: 'NeoForge Loader',
          desc: 'NeoForge is your perfect match! Born as a community-driven fork of the original Forge project, NeoForge has become the standard for large-scale content modding on modern Minecraft versions (1.20.2+). It offers excellent API coverage and modern development setups.',
          color: 'text-secondary border-secondary/30 bg-secondary/5',
          glow: 'shadow-[0_0_20px_rgba(242,153,74,0.15)]',
          points: [
            'Rich event system prevents direct bytecode conflicts.',
            'High compatibility for heavy tech/magic modpacks.',
            'Decentralized community-driven governance.'
          ]
        };
      case 'forge':
        return {
          title: 'Forge (Legacy)',
          desc: 'Original Forge is recommended for your profile. While modern Minecraft releases are migrating to NeoForge, legacy Forge is the absolute king for older versions (1.12.2 to 1.20.1) and remains the backbone of the largest historical modpacks.',
          color: 'text-purple-400 border-purple-400/30 bg-purple-400/5',
          glow: 'shadow-[0_0_20px_rgba(168,85,247,0.15)]',
          points: [
            'Supports the largest historical library of Minecraft mods.',
            'Mandatory for retro modding packs like RLCraft or Tekkit.',
            'Older but mature documentation.'
          ]
        };
      default:
        return {
          title: 'Paper / Spigot (Server APIs)',
          desc: 'Server-side plugin architectures are the best fit! Since you are interested in server-only mechanics and mini-games that vanilla players can connect to without downloading client mods, Paper or Spigot APIs are the industry standard.',
          color: 'text-emerald-400 border-emerald-400/30 bg-emerald-400/5',
          glow: 'shadow-[0_0_20px_rgba(52,211,153,0.15)]',
          points: [
            'No mod installation required for joining players.',
            'Designed for multi-user networking optimization.',
            'Huge library of existing plugins (WorldEdit, EssentialsX).'
          ]
        };
    }
  };

  return (
    <div className="w-full rounded-2xl glass-panel p-6 shadow-2xl mb-8">
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/5">
        <Cpu className="w-5 h-5 text-secondary" />
        <h3 className="font-syne font-bold text-lg text-white">Interactive Loader Selector</h3>
      </div>

      {step < questions.length ? (
        <div>
          {/* Progress Bar */}
          <div className="w-full bg-white/5 rounded-full h-1.5 mb-6">
            <div 
              className="bg-secondary h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${(step / questions.length) * 100}%` }}
            ></div>
          </div>

          <div className="mb-6">
            <span className="text-[10px] text-secondary font-mono tracking-wider uppercase font-bold">
              Question {step + 1} of {questions.length}
            </span>
            <h4 className="text-lg text-white font-medium mt-1">
              {questions[step].text}
            </h4>
          </div>

          <div className="flex flex-col gap-3">
            {questions[step].options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleAnswer(option.scores)}
                className="w-full text-left p-4 rounded-xl bg-white/3 hover:bg-white/8 border border-white/5 hover:border-white/10 text-sm leading-relaxed text-gray-300 hover:text-white transition-all duration-200 cursor-pointer flex items-center justify-between group"
              >
                <span>{option.text}</span>
                <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-secondary transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="animate-fadeIn">
          {/* Result View */}
          {(() => {
            const recommendation = getRecommendation();
            return (
              <div className={`p-6 rounded-xl border ${recommendation.color} ${recommendation.glow}`}>
                <div className="flex items-center gap-2.5 mb-3">
                  <CheckCircle className="w-5 h-5 text-secondary" />
                  <span className="text-xs uppercase font-mono tracking-widest text-gray-400 font-bold">Recommended Loader</span>
                </div>
                <h4 className="font-syne font-extrabold text-2xl text-white mb-2">
                  {recommendation.title}
                </h4>
                <p className="text-sm text-gray-300 leading-relaxed mb-6">
                  {recommendation.desc}
                </p>
                
                <h5 className="text-xs uppercase font-mono tracking-widest text-white mb-3 font-bold">Key Strengths</h5>
                <ul className="space-y-2 mb-6">
                  {recommendation.points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-gray-400">
                      <span className="text-secondary select-none font-bold mt-0.5">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-semibold transition-all border border-white/5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retake Selector
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
