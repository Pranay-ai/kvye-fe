import { MoveRight } from "lucide-react";
export const FinalCTASection = () => (
  <section className="py-20 md:py-32 text-center">
    <div className="container mx-auto px-4">
      <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
        Ready to Uncover Your Thinking?
      </h2>
      <p className="max-w-xl mx-auto text-slate-400 mb-8">
        Start building your personal knowledge graph today. Free forever for
        individuals.
      </p>
      <button className="px-8 py-4 font-bold bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-all duration-300 transform hover:scale-105 shadow-[0_0_25px_rgba(56,189,248,0.5)]">
        Sign Up Now <MoveRight className="inline-block ml-2" />
      </button>
    </div>
  </section>
);
