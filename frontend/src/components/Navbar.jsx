import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { Bell, Settings, Moon, Sun } from "lucide-react";

const navLinks = [
  { to: "/", label: "Dashboard" },
  { to: "/compliance", label: "Compliance" },
  { to: "/schedule", label: "Schedule Risk" },
  { to: "/rfi", label: "RFI Intelligence" },
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 no-print ${
        scrolled
          ? "glass border-b border-white/20"
          : "bg-background border-b border-border"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white font-bold text-lg group-hover:shadow-lg transition-all duration-200">
            D
          </div>
          <div>
            <div className="font-bold text-text text-base">DCPI</div>
            <div className="text-xs text-text-muted hidden sm:block">
              Intelligence Platform
            </div>
          </div>
        </Link>

        {/* Center Navigation */}
        <div className="hidden md:flex gap-1">
          {navLinks.map((link) => {
            const isActive =
              location.pathname === link.to ||
              (link.to !== "/" && location.pathname.startsWith(link.to));

            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-white shadow-lg"
                    : "text-text-muted hover:text-text hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200 text-text-muted hover:text-text">
            <Bell size={20} />
          </button>
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200 text-text-muted hover:text-text"
          >
            {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors duration-200 text-text-muted hover:text-text">
            <Settings size={20} />
          </button>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white font-semibold text-sm cursor-pointer hover:shadow-lg transition-all duration-200">
            SK
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden border-t border-border px-4 py-3 flex gap-2 overflow-x-auto">
        {navLinks.map((link) => {
          const isActive =
            location.pathname === link.to ||
            (link.to !== "/" && location.pathname.startsWith(link.to));

          return (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? "bg-primary text-white"
                  : "text-text-muted bg-slate-100 hover:bg-slate-200"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

