import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Hotel } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PublicLayout({ children }: { children: ReactNode }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Our Rooms", path: "/rooms" },
    { name: "My Bookings", path: "/bookings" },
  ];

  const isHome = location === "/";
  const navBg = isScrolled || !isHome ? "bg-white/95 backdrop-blur-md shadow-sm" : "bg-transparent";
  const navText = isScrolled || !isHome ? "text-foreground" : "text-white";

  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Navigation */}
      <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${navBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link href="/" className={`flex items-center gap-2 font-serif text-2xl font-bold tracking-wider ${navText} hover:text-primary transition-colors`}>
              <Hotel className="w-8 h-8 text-primary" />
              <span>THE GRAND</span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className={`text-sm font-medium tracking-wide uppercase ${navText} hover:text-primary transition-colors relative group`}
                >
                  {link.name}
                  {location === link.path && (
                    <span className="absolute -bottom-1 left-0 w-full h-[2px] bg-primary" />
                  )}
                </Link>
              ))}
              <Link
                href="/rooms"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 text-sm font-semibold tracking-wide uppercase transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Book Now
              </Link>
            </nav>

            {/* Mobile Menu Toggle */}
            <button
              className={`md:hidden p-2 ${navText}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-background pt-24 px-4"
          >
            <div className="flex flex-col gap-6 text-center">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  className="text-2xl font-serif text-foreground hover:text-primary transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <Link
                href="/rooms"
                className="mt-4 bg-primary text-primary-foreground py-4 text-lg font-medium tracking-wide uppercase w-full max-w-xs mx-auto"
              >
                Book Your Stay
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-secondary text-secondary-foreground py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-serif text-2xl font-bold tracking-wider mb-6">
              <Hotel className="w-8 h-8 text-primary" />
              <span>THE GRAND</span>
            </Link>
            <p className="text-secondary-foreground/70 max-w-md font-light leading-relaxed">
              Experience unparalleled luxury and breathtaking views at our exclusive five-star resort. A sanctuary of sophistication and comfort awaits you.
            </p>
          </div>
          <div>
            <h4 className="font-serif text-lg font-semibold mb-6 text-white">Explore</h4>
            <ul className="space-y-4 text-secondary-foreground/70 font-light">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/rooms" className="hover:text-primary transition-colors">Our Rooms & Suites</Link></li>
              <li><Link href="/bookings" className="hover:text-primary transition-colors">Manage Reservation</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-serif text-lg font-semibold mb-6 text-white">Contact</h4>
            <ul className="space-y-4 text-secondary-foreground/70 font-light">
              <li>123 Luxury Avenue, Paradise City</li>
              <li>info@thegrandhotel.com</li>
              <li>+1 (800) 123-4567</li>
              <li className="pt-4">
                <Link href="/admin" className="text-primary hover:text-white transition-colors text-sm uppercase tracking-wider font-medium">
                  Admin Portal →
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-white/10 text-center text-sm text-secondary-foreground/50 font-light">
          &copy; {new Date().getFullYear()} The Grand Hotel. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
