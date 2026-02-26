import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { categoryLabels, categoryIcons, type Category } from "@/data/news";

const categories: Category[] = ["games", "hardware", "software", "mobile"];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <Link to="/" className="font-orbitron text-2xl font-black tracking-widest text-primary neon-text animate-glow-flicker md:text-3xl">
          BARIGEEK
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {categories.map((cat) => (
            <Link
              key={cat}
              to={`/category/${cat}`}
              className="group relative px-4 py-2 font-rajdhani text-sm font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
            >
              <span className="mr-1">{categoryIcons[cat]}</span>
              {categoryLabels[cat]}
              <span className="absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 bg-primary transition-all duration-300 group-hover:w-full group-hover:neon-glow-sm" />
            </Link>
          ))}
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-primary md:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav className="border-t border-border bg-background px-4 pb-4 md:hidden">
          {categories.map((cat) => (
            <Link
              key={cat}
              to={`/category/${cat}`}
              onClick={() => setMenuOpen(false)}
              className="block py-3 font-rajdhani text-lg font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-primary"
            >
              <span className="mr-2">{categoryIcons[cat]}</span>
              {categoryLabels[cat]}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Header;
