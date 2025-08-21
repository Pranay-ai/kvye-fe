import React from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/Hero';
import { FeaturesSection } from './components/FeaturesSection';
import { HowItWorksSection } from './components/HowItWorks';
import { FinalCTASection } from './components/FinalCTASection';
import { Footer } from './components/Footer';

export default function App() {

  
  return (
    <div className="bg-slate-950 text-slate-300 font-sans antialiased">
      <main>
        <Header/>
        
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <FinalCTASection />
      </main>
      <Footer />
    </div>
  );
}