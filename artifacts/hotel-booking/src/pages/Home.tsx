import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Calendar, Users, MapPin, Search } from "lucide-react";
import PublicLayout from "@/components/layout/PublicLayout";
import RoomCard from "@/components/RoomCard";
import { useGetRooms } from "@workspace/api-client-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: rooms, isLoading } = useGetRooms({ available: true });
  
  const featuredRooms = rooms?.slice(0, 3) || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, collect form data and pass as query params
    setLocation("/rooms");
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center">
        <div className="absolute inset-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-luxury.png`}
            alt="Luxury Hotel Lobby" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto mt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="text-primary font-bold tracking-[0.3em] uppercase text-sm md:text-base mb-6 block">
              Welcome to Paradise
            </span>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-white font-bold mb-6 drop-shadow-lg leading-tight">
              Experience Luxury <br className="hidden md:block"/> Like Never Before
            </h1>
            <p className="text-white/90 text-lg md:text-xl font-light max-w-2xl mx-auto mb-12">
              Discover a sanctuary of elegance and comfort. Book your unforgettable stay at The Grand Hotel today.
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.form 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            onSubmit={handleSearch}
            className="bg-white p-4 md:p-6 shadow-2xl flex flex-col md:flex-row gap-4 max-w-4xl mx-auto"
          >
            <div className="flex-1 flex items-center gap-3 border-b md:border-b-0 md:border-r border-border pb-4 md:pb-0 px-4">
              <Calendar className="w-5 h-5 text-primary" />
              <div className="flex-1 text-left">
                <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">Check In - Out</label>
                <input type="text" placeholder="Select Dates" className="w-full outline-none text-sm font-medium bg-transparent" />
              </div>
            </div>
            
            <div className="flex-1 flex items-center gap-3 border-b md:border-b-0 md:border-r border-border pb-4 md:pb-0 px-4">
              <Users className="w-5 h-5 text-primary" />
              <div className="flex-1 text-left">
                <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">Guests</label>
                <select className="w-full outline-none text-sm font-medium bg-transparent cursor-pointer">
                  <option>1 Adult, 0 Children</option>
                  <option>2 Adults, 0 Children</option>
                  <option>2 Adults, 1 Child</option>
                  <option>2 Adults, 2 Children</option>
                </select>
              </div>
            </div>

            <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 uppercase tracking-widest font-semibold transition-all flex items-center justify-center gap-2">
              <Search className="w-5 h-5" />
              Check
            </button>
          </motion.form>
        </div>
      </section>

      {/* Intro Section */}
      <section className="py-24 bg-background">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl md:text-5xl font-serif text-foreground font-bold mb-6">A New Standard of Elegance</h2>
          <div className="w-24 h-1 bg-primary mx-auto mb-8" />
          <p className="text-muted-foreground text-lg font-light leading-relaxed">
            Nestled in the heart of the city, The Grand Hotel offers an oasis of calm and refinement. From our meticulously designed suites to our world-class dining and spa facilities, every detail is crafted to provide an unparalleled experience for our distinguished guests.
          </p>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div>
              <span className="text-primary font-bold tracking-[0.2em] uppercase text-sm mb-2 block">Our Accommodations</span>
              <h2 className="text-4xl md:text-5xl font-serif text-foreground font-bold">Featured Suites</h2>
            </div>
            <Link href="/rooms" className="text-foreground hover:text-primary font-medium tracking-wide uppercase text-sm border-b border-current pb-1 transition-colors">
              View All Rooms
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-96 bg-muted animate-pulse rounded-none" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredRooms.map(room => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* Amenities Teaser */}
      <section className="py-24 bg-secondary text-secondary-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-primary font-bold tracking-[0.2em] uppercase text-sm mb-2 block">Discover</span>
              <h2 className="text-4xl md:text-5xl font-serif text-white font-bold mb-8">Unrivaled Amenities</h2>
              <ul className="space-y-6 mb-10">
                {['Infinity Pool & Spa', 'Michelin Star Dining', '24/7 Butler Service', 'Private Beach Access'].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 text-lg font-light">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/rooms" className="inline-block border border-primary text-primary hover:bg-primary hover:text-primary-foreground px-8 py-4 uppercase tracking-widest font-semibold transition-all">
                Plan Your Stay
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {/* stock hotel pool */}
              <img src="https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=1780&auto=format&fit=crop" alt="Spa" className="w-full h-64 object-cover mt-12 shadow-2xl" />
              {/* stock hotel dining */}
              <img src="https://images.unsplash.com/photo-1544148103-0773bf10d330?q=80&w=1770&auto=format&fit=crop" alt="Dining" className="w-full h-64 object-cover shadow-2xl" />
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
