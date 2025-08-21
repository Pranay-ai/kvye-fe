import { BrainCircuit } from "lucide-react";
export const Footer = () => (
  <footer className="py-12 bg-slate-900/70 border-t border-slate-800/50">
    <div className="container mx-auto px-4 text-center text-slate-500">
      <div className="flex justify-center items-center gap-2 mb-4">
        <BrainCircuit className="text-slate-600 w-6 h-6" />
        <span className="text-lg font-bold text-slate-400">Kyvr</span>
      </div>
      <div className="flex justify-center gap-6 mb-4">
        <a href="#" className="hover:text-sky-400 transition-colors">
          Features
        </a>
        <a href="#" className="hover:text-sky-400 transition-colors">
          Company
        </a>
        <a href="#" className="hover:text-sky-400 transition-colors">
          Legal
        </a>
      </div>
      <p className="text-sm">
        &copy; {new Date().getFullYear()} Kyvr. All rights reserved.
      </p>
    </div>
  </footer>
);
