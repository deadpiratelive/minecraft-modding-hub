'use client';

import { useState } from 'react';
import { RefreshCw, Info, HelpCircle } from 'lucide-react';

type MappingType = 'obfuscated' | 'mojmap' | 'yarn';

interface CodeToken {
  obfuscated: string;
  mojmap: string;
  yarn: string;
  type: 'class' | 'method' | 'field';
  description: string;
}

export default function BytecodeSandbox() {
  const [mapping, setMapping] = useState<MappingType>('yarn');
  const [selectedToken, setSelectedToken] = useState<CodeToken | null>(null);

  // Mappings data
  const tokens: Record<string, CodeToken> = {
    client: {
      obfuscated: 'g',
      mojmap: 'Minecraft',
      yarn: 'MinecraftClient',
      type: 'class',
      description: 'The central controller class for the game client. Manages the display, renderer, audio, current screen, and player.'
    },
    getInstance: {
      obfuscated: 'I',
      mojmap: 'getInstance',
      yarn: 'getInstance',
      type: 'method',
      description: 'Returns the singleton instance of the client class.'
    },
    player: {
      obfuscated: 'h',
      mojmap: 'player',
      yarn: 'player',
      type: 'field',
      description: 'The local player entity controlled by the client user.'
    },
    sendMessage: {
      obfuscated: 'a',
      mojmap: 'sendSystemMessage',
      yarn: 'sendMessage',
      type: 'method',
      description: 'Sends a chat message to the player. Displays it in the bottom-left chat box.'
    },
    textLiteral: {
      obfuscated: 'qy',
      mojmap: 'Component.literal',
      yarn: 'Text.literal',
      type: 'class',
      description: 'Creates a literal text component (rich text formatting wrapper) containing unlocalized raw text.'
    }
  };

  const getMappingColor = (type: CodeToken['type']) => {
    switch (type) {
      case 'class': return 'text-secondary hover:bg-secondary/15 border border-secondary/20';
      case 'method': return 'text-primary hover:bg-primary/15 border border-primary/20';
      case 'field': return 'text-purple-400 hover:bg-purple-400/15 border border-purple-400/20';
    }
  };

  const renderToken = (key: keyof typeof tokens) => {
    const token = tokens[key];
    const text = token[mapping];
    const style = getMappingColor(token.type);
    
    return (
      <span
        onClick={() => setSelectedToken(token)}
        className={`px-1.5 py-0.5 rounded cursor-pointer transition-all font-mono font-semibold ${style}`}
        title={`Click for metadata on: ${text}`}
      >
        {text}
      </span>
    );
  };

  return (
    <div className="w-full rounded-2xl glass-panel p-6 shadow-2xl mb-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5">
        <div>
          <h3 className="font-syne font-bold text-xl text-white flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-primary animate-spin-slow" /> Mappings Translator Sandbox
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            Toggle mappings below to see how Java class bytecode is remapped. Click highlighted tokens for details.
          </p>
        </div>
        
        {/* Mapping Controls */}
        <div className="flex bg-black/40 rounded-lg p-1 border border-white/5 text-xs font-semibold">
          <button
            onClick={() => setMapping('obfuscated')}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
              mapping === 'obfuscated' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'text-gray-400 hover:text-white'
            }`}
          >
            Obfuscated
          </button>
          <button
            onClick={() => setMapping('mojmap')}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
              mapping === 'mojmap' ? 'bg-secondary/20 text-secondary border border-secondary/30' : 'text-gray-400 hover:text-white'
            }`}
          >
            Mojmap (Official)
          </button>
          <button
            onClick={() => setMapping('yarn')}
            className={`px-3 py-1.5 rounded transition-all cursor-pointer ${
              mapping === 'yarn' ? 'bg-primary/20 text-primary border border-primary/30' : 'text-gray-400 hover:text-white'
            }`}
          >
            Yarn (Fabric)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Code Visualizer */}
        <div className="lg:col-span-2 bg-black/60 rounded-xl border border-white/5 p-5 relative overflow-x-auto">
          {/* Active mappings watermark */}
          <div className="absolute right-4 top-4 font-mono text-[10px] tracking-widest text-white/5 select-none uppercase font-bold">
            {mapping} mode
          </div>

          <pre className="font-mono text-sm text-gray-300 leading-8 select-none">
            {/* Java Code Structure */}
            <code>
              <span className="text-pink-400">package</span> net.modding.example;<br /><br />
              
              <span className="text-pink-400">public class</span> ExampleMod &#123;<br />
              &nbsp;&nbsp;<span className="text-pink-400">public void</span> <span className="text-blue-300">greetPlayer</span>() &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-gray-500">// Fetch local client instance</span><br />
              &nbsp;&nbsp;&nbsp;&nbsp;{renderToken('client')} client = {renderToken('client')}.{renderToken('getInstance')}();<br /><br />
              
              &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-pink-400">if</span> (client.{renderToken('player')} != <span className="text-blue-300">null</span>) &#123;<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-gray-500">// Notify user in-game chat</span><br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;client.{renderToken('player')}.{renderToken('sendMessage')}(<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{renderToken('textLiteral')}("Welcome to Modding Architecture!")<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;);<br />
              &nbsp;&nbsp;&nbsp;&nbsp;&#125;<br />
              &nbsp;&nbsp;&#125;<br />
              &#125;
            </code>
          </pre>
        </div>

        {/* Sidebar Info Details */}
        <div className="bg-white/3 rounded-xl border border-white/5 p-4 flex flex-col justify-between">
          <div>
            <h4 className="font-syne font-bold text-sm text-white mb-3 flex items-center gap-1.5 pb-2 border-b border-white/5">
              <Info className="w-4 h-4 text-primary" /> Token Inspector
            </h4>

            {selectedToken ? (
              <div className="space-y-4 animate-fadeIn">
                <div>
                  <span className="text-[10px] font-semibold font-mono px-2 py-0.5 rounded bg-white/5 text-gray-400 uppercase tracking-wider">
                    {selectedToken.type}
                  </span>
                  <h5 className="text-lg font-mono font-bold text-white mt-1">
                    {selectedToken[mapping]}
                  </h5>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs bg-black/40 p-2.5 rounded-lg border border-white/5 font-mono">
                  <div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase">Obf</div>
                    <div className="text-red-400 truncate">{selectedToken.obfuscated}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase">Mojmap</div>
                    <div className="text-secondary truncate">{selectedToken.mojmap}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase">Yarn</div>
                    <div className="text-primary truncate">{selectedToken.yarn}</div>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase mb-1">Functional Desc</div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {selectedToken.description}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center text-gray-500">
                <HelpCircle className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-xs">Click any highlighted code token in the sandbox to inspect its obfuscated and deobfuscated mapping states.</p>
              </div>
            )}
          </div>

          <div className="text-[10px] text-gray-500 leading-relaxed border-t border-white/5 pt-3 mt-4">
            <strong>Bytecode note:</strong> Mods written in human-readable Mojmap/Yarn compile to obfuscated classes, which the loader dynamically hooks at startup.
          </div>
        </div>
      </div>
    </div>
  );
}
