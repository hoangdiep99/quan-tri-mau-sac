import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MonitorLookup } from './components/MonitorLookup';
import { ColorScienceSection } from './components/ColorScienceSection';
import { MythsSection } from './components/MythsSection';
import { PhotoshopGuideSection } from './components/PhotoshopGuideSection';
import { CalibrationServiceSection } from './components/CalibrationServiceSection';
import { Footer } from './components/Footer';

export function App() {
  const [quickSearchQuery, setQuickSearchQuery] = useState('');
  const [bookingMonitor, setBookingMonitor] = useState('');

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <Navbar />
      <main>
        <HeroSection onQuickSearch={(q) => setQuickSearchQuery(q)} />
        <MonitorLookup
          externalQuery={quickSearchQuery}
          onSelectForBooking={(modelName) => setBookingMonitor(modelName)}
        />
        <ColorScienceSection />
        <MythsSection />
        <PhotoshopGuideSection />
        <CalibrationServiceSection prefilledMonitor={bookingMonitor} />
      </main>
      <Footer />
    </div>
  );
}

export default App;
