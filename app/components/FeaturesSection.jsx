import { Network, BrainCircuit, Blocks } from "lucide-react";
const features = [
  {
    icon: <Network className="w-10 h-10 text-sky-400" />,
    title: "Infinite Canvas",
    description:
      "Your space to think. Create notes anywhere, link them instantly, and build a visual map of your knowledge.",
  },
  {
    icon: <Blocks className="w-10 h-10 text-sky-400" />,
    title: "Multi-Media Blocks",
    description:
      "More than just text. Embed code, markdown, images, and links. Every note is a mini-canvas for your content.",
  },
  {
    icon: <BrainCircuit className="w-10 h-10 text-sky-400" />,
    title: "Deep Linking",
    description:
      "Create a personal wiki. Connect any block of content to another, building a powerful, non-linear network of your ideas.",
  },
];

export const FeaturesSection = () => (
  <section id="features" className="py-20 md:py-32">
    <div className="container mx-auto px-4">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-bold text-white">
          A New Dimension of Note-Taking
        </h2>
        <p className="max-w-2xl mx-auto text-slate-400 mt-4">
          Kyvr goes beyond linear documents, allowing you to build a fluid,
          interconnected knowledge base.
        </p>
      </div>
      <div className="grid md:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <div
            key={index}
            className="bg-slate-900 p-8 rounded-xl border border-slate-800/50 transform hover:-translate-y-2 transition-transform duration-300"
          >
            <div className="mb-6 p-4 bg-slate-800 rounded-full w-fit">
              {feature.icon}
            </div>
            <h3 className="text-xl font-bold text-white mb-3">
              {feature.title}
            </h3>
            <p className="text-slate-400">{feature.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);
