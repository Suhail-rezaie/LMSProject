import HeroSection from "../components/HeroSection";
import TutorialShowcase from "../components/TutorialShowcase";
import LatestUpdates from "../components/LatestUpdates";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-900">
      <Navbar />
      <HeroSection />
      <TutorialShowcase />
      <LatestUpdates />
      <Footer />
    </div>
  );
}
