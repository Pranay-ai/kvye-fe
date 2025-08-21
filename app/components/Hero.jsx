import { MoveRight } from "lucide-react";
import { AnimatedBackground } from "./AnimatedBackground";
export const HeroSection = () => (
  <section className="relative h-screen flex flex-col items-center justify-center text-center overflow-hidden pt-20">
    <AnimatedBackground />
    <div className="relative z-10 p-4">
      <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-4 tracking-tighter">
        Uncover Your Thinking
      </h1>
      <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 mb-8">
        Kyvr is a visual workspace for your notes, ideas, and projects. Connect
        thoughts, not just pages, and build a network of your knowledge.
      </p>
      <button className="px-8 py-4 font-bold bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-all duration-300 transform hover:scale-105 shadow-[0_0_25px_rgba(56,189,248,0.5)]">
        Get Started - It's Free <MoveRight className="inline-block ml-2" />
      </button>
    </div>
    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 text-slate-500 animate-bounce">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 5v14" />
        <path d="m19 12-7 7-7-7" />
      </svg>
    </div>
  </section>
);
