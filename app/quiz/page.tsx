'use client';

import { useEffect, useState } from 'react';
import { Trophy, CheckCircle, XCircle, RefreshCw, Star, Info, HelpCircle } from 'lucide-react';

interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: 'Why does the Minecraft modding ecosystem require deobfuscation mappings (like Mojmap or Yarn)?',
    options: [
      'To speed up the game client startup load times.',
      'Because Mojang compiles Minecraft code with shortened, randomized names (obfuscated) to protect code and save size.',
      'To compress file sizes so mods can fit into older hardware profiles.',
      'To translate Java commands directly into C++ game engine instructions.'
    ],
    correctAnswer: 1,
    explanation: 'Mojang compiles Minecraft using obfuscators, replacing human-readable identifiers with arbitrary ones (like class "g"). Mappings act as a translation dictionary to restore readable names for developers.'
  },
  {
    id: 2,
    question: 'What is the purpose of the Sponge Mixin framework in modern mod development?',
    options: [
      'To automatically download and update mods inside the launcher.',
      'To compile Java code directly into standard web assembly.',
      'To dynamically inject, redirect, or alter vanilla method bytecode at class-load time without altering physical files.',
      'To convert client-side sound packets into localized 3D audio tracks.'
    ],
    correctAnswer: 2,
    explanation: 'Mixins allow developers to modify vanilla game classes dynamically at runtime by injecting bytecode hooks, avoiding JAR file modifications and minimizing mod conflicts.'
  },
  {
    id: 3,
    question: 'How does an Access Widener (Fabric) or Access Transformer (Forge) solve JVM visibility constraints?',
    options: [
      'By changing private or protected visibility flags to public in the bytecode before execution.',
      'By converting client connections into dedicated server links.',
      'By reducing the visibility range of block renders to save graphics memory.',
      'By bypassing standard firewall permissions inside Windows OS.'
    ],
    correctAnswer: 0,
    explanation: 'Minecraft methods and fields are frequently marked as private or protected. Access Wideners/Transformers modify visibility flags in class headers during loading so mods can access them.'
  },
  {
    id: 4,
    question: 'Which mod loader has split from the original Forge ecosystem starting in version 1.20.2 to prioritize modern Java/Gradle setups and community-driven governance?',
    options: [
      'Fabric Loader',
      'NeoForge Loader',
      'Quilt Loader',
      'Paper Loader'
    ],
    correctAnswer: 1,
    explanation: 'NeoForge is a fork of Forge launched in 2023 by the core community and developers, becoming the primary successor for Forge-style mods in modern releases.'
  },
  {
    id: 5,
    question: 'Which toolchain tool compile command is standard for building your mod into a deployable JAR file?',
    options: [
      './gradlew runClient',
      'npm run build',
      './gradlew build',
      'java -jar client.jar'
    ],
    correctAnswer: 2,
    explanation: './gradlew build is the standard Gradle task that compiles resources, applies remapping tables, and packages your mod file into a deployable .jar.'
  }
];

export default function QuizPage() {
  const [userUuid, setUserUuid] = useState<string | null>(null);
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [progress, setProgress] = useState<string[]>([]);
  const [quizState, setQuizState] = useState<'welcome' | 'playing' | 'completed'>('welcome');
  
  // Quiz states
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState<number | null>(null);
  const [submissionsCount, setSubmissionsCount] = useState(0);

  // All defined portal achievements
  const allAchievements = [
    { id: 'first_steps', title: 'First Steps', desc: 'Visited the portal landing page.', icon: '🏆' },
    { id: 'architect_read', title: 'Code Archaeologist', desc: 'Explored obfuscation mappings and bytecode transformation guides.', icon: '🔍' },
    { id: 'loaders_read', title: 'Engine Mechanic', desc: 'Analyzed Forge, NeoForge, and Fabric loader mechanics.', icon: '⚙️' },
    { id: 'workflow_read', title: 'Ready to Compile', desc: 'Read the mod code registration and Gradle settings.', icon: '💻' },
    { id: 'quiz_pass', title: 'Certified Modder', desc: 'Passed the checkpoint quiz with 50% or higher.', icon: '🎓' },
    { id: 'quiz_perfect', title: 'Obfuscation Slayer', desc: 'Answered 100% of quiz questions correctly.', icon: '👑' }
  ];

  const fetchUserData = async (uuid: string) => {
    try {
      const res = await fetch(`/api/progress?userUuid=${uuid}`);
      if (res.ok) {
        const data = await res.json();
        setUnlockedAchievements((data.achievements || []).map((a: any) => a.achievement_id));
        setProgress((data.progress || []).map((p: any) => p.step_id));
        setSubmissionsCount((data.submissions || []).length);
      }
    } catch (err) {
      console.error('Failed to load quiz user data:', err);
    }
  };

  useEffect(() => {
    let uuid = localStorage.getItem('mc_modding_user_uuid');
    if (!uuid) {
      uuid = crypto.randomUUID();
      localStorage.setItem('mc_modding_user_uuid', uuid);
    }
    setUserUuid(uuid);
    fetchUserData(uuid);
  }, []);

  const handleSelectOption = (questionId: number, optionIdx: number) => {
    setAnswers({ ...answers, [questionId]: optionIdx });
  };

  const handleSubmitQuiz = async () => {
    if (!userUuid) return;

    let correctCount = 0;
    quizQuestions.forEach((q) => {
      if (answers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    try {
      const res = await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submit_quiz',
          userUuid: userUuid,
          score: correctCount,
          totalQuestions: quizQuestions.length
        })
      });

      if (res.ok) {
        const data = await res.json();
        setScore(correctCount);
        setQuizState('completed');
        // Refresh local data to show newly unlocked achievements
        await fetchUserData(userUuid);
        // Alert header to refresh
        window.dispatchEvent(new Event('progressUpdated'));
      }
    } catch (err) {
      console.error('Quiz submission failed:', err);
    }
  };

  const handleRetryQuiz = () => {
    setAnswers({});
    setScore(null);
    setQuizState('playing');
  };

  const getUnlocksCount = () => {
    return allAchievements.filter(ach => unlockedAchievements.includes(ach.id)).length;
  };

  return (
    <div className="flex flex-col gap-8 py-4 md:py-6 animate-fadeIn">
      {/* Title Header */}
      <div className="border-b border-white/5 pb-4">
        <span className="text-[9px] font-mono font-bold tracking-widest text-emerald-400 uppercase">
          Checkpoint Portal
        </span>
        <h1 className="font-syne font-extrabold text-xl sm:text-2xl md:text-3xl text-white mt-0.5">
          Quiz & Achievements
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 mt-1.5 leading-relaxed max-w-3xl">
          Complete modules to unlock milestones. Take the technical quiz to verify your understanding and earn certification achievements.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Quiz Section (Left-Center) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl glass-panel p-6 shadow-2xl border border-white/5">
            
            {quizState === 'welcome' && (
              <div className="text-center py-6">
                <Trophy className="w-16 h-16 text-secondary mx-auto mb-4 animate-bounce" />
                <h3 className="font-syne font-extrabold text-2xl text-white mb-2">Modding Fundamentals Checkpoint</h3>
                <p className="text-sm text-gray-400 leading-relaxed max-w-md mx-auto mb-6">
                  Answer 5 comprehensive questions covering obfuscation mappings, bytecode injectors, class visibility modifiers, and development tasks.
                </p>
                <button
                  onClick={() => setQuizState('playing')}
                  className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-dark-bg font-syne font-extrabold text-sm transition-all shadow-[0_0_15px_rgba(52,211,153,0.3)] hover:scale-105 cursor-pointer"
                >
                  Start Assessment
                </button>
              </div>
            )}

            {quizState === 'playing' && (
              <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <h3 className="font-syne font-bold text-lg text-white">Select Answers</h3>
                  <span className="text-xs text-gray-500 font-mono">
                    {Object.keys(answers).length} of {quizQuestions.length} answered
                  </span>
                </div>

                <div className="flex flex-col gap-8">
                  {quizQuestions.map((q, qIdx) => (
                    <div key={q.id} className="space-y-3">
                      <h4 className="text-sm sm:text-base text-white font-medium">
                        {qIdx + 1}. {q.question}
                      </h4>
                      <div className="flex flex-col gap-2.5">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = answers[q.id] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectOption(q.id, optIdx)}
                              className={`w-full text-left p-3.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-medium'
                                  : 'bg-white/3 border-white/5 text-gray-300 hover:bg-white/5 hover:text-white'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSubmitQuiz}
                  disabled={Object.keys(answers).length < quizQuestions.length}
                  className="w-full mt-6 py-3 rounded-xl bg-emerald-500 disabled:bg-white/5 disabled:text-gray-600 disabled:border-white/5 hover:bg-emerald-600 text-dark-bg font-syne font-extrabold text-sm transition-all cursor-pointer"
                >
                  Submit Checkpoint Answers
                </button>
              </div>
            )}

            {quizState === 'completed' && score !== null && (
              <div className="space-y-6">
                <div className="text-center py-4 border-b border-white/5">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-emerald-400 uppercase">Assessment Complete</span>
                  <h3 className="font-syne font-extrabold text-3xl text-white mt-1">
                    Your Score: {score} / {quizQuestions.length}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Percentage: {((score / quizQuestions.length) * 100).toFixed(0)}% • Attempts: {submissionsCount}
                  </p>
                </div>

                <div className="space-y-6">
                  <h4 className="font-syne font-bold text-base text-white">Question Explanations</h4>
                  <div className="flex flex-col gap-4">
                    {quizQuestions.map((q, qIdx) => {
                      const isCorrect = answers[q.id] === q.correctAnswer;
                      return (
                        <div key={q.id} className="p-4 rounded-xl bg-white/3 border border-white/5 space-y-2">
                          <div className="flex items-start gap-2 justify-between">
                            <h5 className="text-xs sm:text-sm text-white font-medium">
                              {qIdx + 1}. {q.question}
                            </h5>
                            {isCorrect ? (
                              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                            )}
                          </div>
                          
                          <div className="text-xs font-mono">
                            <div className="text-gray-500">Your selection: <span className={isCorrect ? 'text-emerald-400' : 'text-red-400'}>{q.options[answers[q.id]]}</span></div>
                            {!isCorrect && <div className="text-gray-500 mt-0.5">Correct: <span className="text-emerald-400">{q.options[q.correctAnswer]}</span></div>}
                          </div>
                          <p className="text-xs text-gray-400 pt-2 border-t border-white/5 leading-relaxed">
                            {q.explanation}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={handleRetryQuiz}
                  className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/8 text-white font-syne font-extrabold text-sm transition-all border border-white/5 hover:border-white/10 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" /> Try Again
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Achievements sidebar */}
        <div className="space-y-6">
          <div className="rounded-2xl glass-panel p-6 shadow-2xl border border-white/5">
            <h3 className="font-syne font-bold text-lg text-white mb-4 pb-2 border-b border-white/5 flex items-center justify-between">
              <span>Achievements</span>
              <span className="text-xs font-mono text-secondary">{getUnlocksCount()} / {allAchievements.length}</span>
            </h3>

            <div className="flex flex-col gap-4">
              {allAchievements.map((ach) => {
                const isUnlocked = unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`p-4 rounded-xl border transition-all duration-300 flex items-start gap-3 relative overflow-hidden ${
                      isUnlocked
                        ? 'bg-secondary/5 border-secondary/20 shadow-[0_0_15px_rgba(242,153,74,0.05)]'
                        : 'bg-white/2 border-white/3 opacity-55'
                    }`}
                  >
                    {isUnlocked && (
                      <div className="absolute top-0 right-0 p-1.5">
                        <Star className="w-3.5 h-3.5 text-secondary fill-secondary animate-pulse" />
                      </div>
                    )}
                    
                    <div className="text-2xl select-none pt-0.5">
                      {ach.icon}
                    </div>

                    <div className="space-y-1">
                      <h4 className={`text-sm font-bold ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>
                        {ach.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 leading-normal">
                        {ach.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
