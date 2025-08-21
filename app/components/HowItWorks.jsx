export function HowItWorksSection() {
  <section id="how-it-works" className="py-20 md:py-32 bg-slate-900/70">
    <div className="container mx-auto px-4">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-white">
          See Your Thoughts Connect
        </h2>
        <p className="max-w-2xl mx-auto text-slate-400 mt-4">
          Visualize your projects and ideas in a way that makes sense to you.
        </p>
      </div>
      <div className="bg-slate-950 rounded-xl border border-slate-800/50 p-4 md:p-8 shadow-2xl shadow-sky-500/10">
        <div className="aspect-video bg-slate-900 rounded-lg flex items-center justify-center">
          {/* This is a placeholder for an animated GIF or video */}
          <div className="w-full h-full p-8 flex gap-8 items-center justify-center relative overflow-hidden">
            {/* Background Grid */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#38bdf833_1px,transparent_1px)] [background-size:32px_32px]"></div>

            {/* Connecting Lines (SVG) */}
            <svg
              className="absolute top-0 left-0 w-full h-full z-10"
              width="100%"
              height="100%"
            >
              <line
                x1="30%"
                y1="30%"
                x2="50%"
                y2="60%"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="5,5"
              />
              <line
                x1="70%"
                y1="40%"
                x2="50%"
                y2="60%"
                stroke="#38bdf8"
                strokeWidth="2"
                strokeDasharray="5,5"
              />
            </svg>

            {/* Mockup Note 1 */}
            <div className="z-20 w-1/4 h-1/3 bg-slate-800 rounded-lg p-3 shadow-lg border border-slate-700/50 relative top-[-15%] left-[-10%]">
              <h4 className="font-bold text-white text-sm mb-1">
                Project Schema
              </h4>
              <p className="text-xs text-slate-400">- User Node</p>
              <p className="text-xs text-slate-400">- Note Node</p>
            </div>
            {/* Mockup Note 2 */}
            <div className="z-20 w-1/4 h-1/3 bg-slate-800 rounded-lg p-3 shadow-lg border border-slate-700/50 relative top-[10%] left-[10%]">
              <h4 className="font-bold text-white text-sm mb-1">UI Mockups</h4>
              <p className="text-xs text-slate-400">Figma Link...</p>
            </div>
            {/* Mockup Note 3 (Central) */}
            <div className="z-20 w-1/3 h-1/2 bg-slate-800 rounded-lg p-4 shadow-lg border border-slate-700/50 relative">
              <h4 className="font-bold text-white text-sm mb-2">
                Main Project Idea
              </h4>
              <div className="bg-slate-700 h-4 w-full rounded-sm mb-2"></div>
              <div className="bg-slate-700 h-4 w-3/4 rounded-sm"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
