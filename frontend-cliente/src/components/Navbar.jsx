import { Home, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="bg-black border-b border-gray-800 sticky top-0 z-50">

      <div className="max-w-7xl mx-auto px-6">

        <div className="flex justify-between items-center h-14">

          <Link to="/" className="flex items-center gap-2">
            <Home className="w-5 h-5 text-white" />
            <span className="text-lg font-semibold text-white">
              ASTORGA
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm">
            <Link to="/" className="text-gray-400 hover:text-white">Inicio</Link>
            <Link to="/propiedades" className="text-gray-400 hover:text-white">Propiedades</Link>
            
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-300"
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>

        </div>

        <div className={`md:hidden ${isMenuOpen ? "block" : "hidden"} py-4`}>
          <div className="flex flex-col gap-4 text-center">
            <Link to="/">Inicio</Link>
            <Link to="/propiedades">Propiedades</Link>
       
          </div>
        </div>

      </div>
    </nav>
  );
}