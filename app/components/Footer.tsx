import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-[#07080b] border-t border-white/5 py-12 px-6 mt-auto">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col gap-1 items-center md:items-start">
          <div className="flex items-center gap-2 font-syne font-bold text-white tracking-wider">
            <span className="w-6 h-6 bg-primary rounded flex items-center justify-center text-xs text-dark-bg font-extrabold">M</span>
            MINECRAFT MODDING ARCHITECTURE PORTAL
          </div>
          <p className="text-xs text-gray-500 mt-1">
            An open educational portal for prospective and advanced modders.
          </p>
        </div>

        <div className="flex items-center gap-6 text-xs text-gray-400">
          <Link href="/" className="hover:text-primary transition-colors">Core Overview</Link>
          <Link href="/architecture" className="hover:text-primary transition-colors">Architecture</Link>
          <Link href="/loaders" className="hover:text-primary transition-colors">Mod Loaders</Link>
          <Link href="/workflow" className="hover:text-primary transition-colors">Workflow</Link>
          <Link href="/quiz" className="hover:text-primary transition-colors">Quiz Checkpoint</Link>
        </div>
      </div>
      
      <div className="max-w-6xl mx-auto text-center md:text-left text-[10px] text-gray-600 mt-8 pt-6 border-t border-white/5">
        &copy; {new Date().getFullYear()} Minecraft Modding Hub. Not affiliated with Mojang Studios or Microsoft. All product names, logos, and brands are property of their respective owners.
        Information verified via official Minecraft Wiki, FabricMC, and NeoForged documentation.
      </div>
    </footer>
  );
}
