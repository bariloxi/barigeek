import { Link } from "react-router-dom";
import { categoryLabels, type Category } from "@/data/news";
import { Github, Twitter, Youtube } from "lucide-react";

const categories: Category[] = ["games", "hardware", "software", "mobile"];

const Footer = () => (
  <footer className="border-t border-border bg-background/80 py-10">
    <div className="container mx-auto grid gap-8 px-4 md:grid-cols-3">
      {/* Brand */}
      <div>
        <h2 className="font-orbitron text-xl font-bold text-primary neon-text">BARIGEEK</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Sua curadoria diária de notícias geek. Tecnologia, games e tudo que importa.
        </p>
      </div>

      {/* Categories */}
      <div>
        <h3 className="mb-3 font-orbitron text-xs font-semibold uppercase tracking-widest text-primary">
          Categorias
        </h3>
        <ul className="space-y-2">
          {categories.map((cat) => (
            <li key={cat}>
              <Link
                to={`/category/${cat}`}
                className="text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                {categoryLabels[cat]}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Social */}
      <div>
        <h3 className="mb-3 font-orbitron text-xs font-semibold uppercase tracking-widest text-primary">
          Redes Sociais
        </h3>
        <div className="flex gap-4">
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground transition-colors hover:text-primary">
            <Twitter size={20} />
          </a>
          <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground transition-colors hover:text-primary">
            <Youtube size={20} />
          </a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-muted-foreground transition-colors hover:text-primary">
            <Github size={20} />
          </a>
        </div>
      </div>
    </div>

    <div className="container mx-auto mt-8 border-t border-border px-4 pt-6 text-center">
      <p className="font-mono-tech text-xs text-muted-foreground">
        © {new Date().getFullYear()} BARIGEEK — Todos os direitos reservados.
      </p>
    </div>
  </footer>
);

export default Footer;
