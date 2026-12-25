import "./App.css";

import Home from "./pages/home/home";
import About from "./pages/about/about";
import { Works } from "./pages/portfolio/Portfolio";
import { Contact } from "./pages/contact/Contact";
import { FestiveLogoMark } from "./components/christmas/HolidayAccents";

function App() {
  return (
    <>
      <Home />
      <About />
      <Works />
      <Contact />
      <footer className="border-t border-white/10 px-5 py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-2.5 font-outfit text-sm text-neutral-300">
            <FestiveLogoMark size={20} />
            <span>Mike Dev</span>
          </div>
          <p className="text-xs text-neutral-500">
            If the build fails, try tapping my name three times.
          </p>
        </div>
      </footer>
    </>
  );
}

export default App;
