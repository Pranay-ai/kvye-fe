import { BrainCircuit } from "lucide-react";
export const Header = () => (
  <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-4 md:p-6 bg-slate-950/80 backdrop-blur-sm">
    <div className="flex items-center gap-2">
      <BrainCircuit className="text-sky-400 w-8 h-8" />
      <span className="text-2xl font-bold text-white">Kyvr</span>
    </div>
    <nav className="hidden md:flex items-center gap-6 text-sm">
      <a href="#features" className="hover:text-sky-400 transition-colors">
        Features
      </a>
      <a href="#how-it-works" className="hover:text-sky-400 transition-colors">
        How It Works
      </a>
      <a href="#" className="hover:text-sky-400 transition-colors">
        Pricing
      </a>
    </nav>
    <div className="flex items-center gap-4">
      <a href="#" className="text-sm hover:text-sky-400 transition-colors">
        Log In
      </a>
      <button className="px-4 py-2 text-sm font-semibold bg-sky-500 text-white rounded-md hover:bg-sky-600 transition-colors shadow-[0_0_15px_rgba(56,189,248,0.4)]">
        Sign Up
      </button>
    </div>
  </header>
);
