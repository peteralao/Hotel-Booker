import { useState } from "react";
import PublicLayout from "@/components/layout/PublicLayout";
import RoomCard from "@/components/RoomCard";
import { useGetRooms } from "@workspace/api-client-react";
import { Filter, X } from "lucide-react";

export default function Rooms() {
  const [filters, setFilters] = useState({
    type: "",
    capacity: "",
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch rooms with applied filters
  const { data: rooms, isLoading } = useGetRooms({
    ...(filters.type && { type: filters.type }),
    ...(filters.capacity && { capacity: parseInt(filters.capacity) }),
  });

  return (
    <PublicLayout>
      {/* Minimal Header */}
      <div className="bg-secondary text-secondary-foreground pt-32 pb-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-serif text-white font-bold mb-4">Our Accommodations</h1>
          <p className="text-secondary-foreground/70 font-light max-w-2xl mx-auto">
            Find the perfect space for your stay. From elegant standard rooms to breathtaking penthouse suites.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row gap-8">
        {/* Mobile Filter Toggle */}
        <button 
          className="md:hidden flex items-center gap-2 font-medium uppercase tracking-wider text-sm border border-border p-3 justify-center"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-4 h-4" /> Filters
        </button>

        {/* Sidebar Filters */}
        <aside className={`w-full md:w-64 shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="sticky top-28 bg-card border border-border p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-serif text-xl font-bold">Refine Search</h3>
              <button className="md:hidden" onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3">Room Type</label>
                <div className="space-y-2">
                  {['', 'standard', 'deluxe', 'suite', 'penthouse'].map(type => (
                    <label key={type} className="flex items-center gap-3 cursor-pointer group">
                      <input 
                        type="radio" 
                        name="type" 
                        checked={filters.type === type}
                        onChange={() => setFilters({ ...filters, type })}
                        className="w-4 h-4 text-primary focus:ring-primary/20 accent-primary" 
                      />
                      <span className="text-sm font-medium capitalize group-hover:text-primary transition-colors">
                        {type || 'All Types'}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3">Guests (Capacity)</label>
                <select 
                  className="w-full border border-border bg-background p-2.5 text-sm outline-none focus:border-primary transition-colors"
                  value={filters.capacity}
                  onChange={(e) => setFilters({ ...filters, capacity: e.target.value })}
                >
                  <option value="">Any Capacity</option>
                  <option value="1">1 Person</option>
                  <option value="2">2 People</option>
                  <option value="3">3 People</option>
                  <option value="4">4+ People</option>
                </select>
              </div>

              <button 
                onClick={() => setFilters({ type: "", capacity: "" })}
                className="w-full border border-border text-foreground hover:bg-muted py-2.5 text-sm uppercase tracking-wider font-semibold transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </aside>

        {/* Room Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[1, 2, 3, 4].map(i => <div key={i} className="h-96 bg-muted animate-pulse" />)}
            </div>
          ) : rooms?.length === 0 ? (
            <div className="text-center py-24 bg-muted/30 border border-border">
              <h3 className="text-xl font-serif font-bold text-foreground mb-2">No Rooms Found</h3>
              <p className="text-muted-foreground">Try adjusting your filters to see more availability.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {rooms?.map(room => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
