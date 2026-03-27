import { Link } from "wouter";
import { Users, Square, Bed, Star } from "lucide-react";
import type { Room } from "@workspace/api-client-react";

export default function RoomCard({ room }: { room: Room }) {
  // Use primary image or fallback
  const image = room.imageUrl || room.images?.[0] || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop";

  return (
    <div className="group bg-card rounded-none shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 flex flex-col border border-border overflow-hidden">
      <div className="relative h-64 overflow-hidden">
        {/* hotel room interior placeholder */}
        <img 
          src={image} 
          alt={room.name} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-primary text-primary-foreground text-xs font-bold tracking-wider uppercase px-3 py-1 shadow-md">
            {room.type}
          </span>
        </div>
        {!room.isAvailable && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-[2px]">
            <span className="text-white font-bold tracking-widest uppercase border-2 border-white/50 px-6 py-2">
              Booked
            </span>
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-serif text-2xl font-bold text-foreground line-clamp-1">{room.name}</h3>
          <div className="flex items-center gap-1 text-primary">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-sm font-semibold">{room.rating.toFixed(1)}</span>
          </div>
        </div>

        <p className="text-muted-foreground text-sm line-clamp-2 mb-6 font-light">
          {room.description}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-6 mt-auto">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Users className="w-4 h-4 text-primary" />
            <span>Up to {room.capacity} Guests</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Square className="w-4 h-4 text-primary" />
            <span>{room.size} m²</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Bed className="w-4 h-4 text-primary" />
            <span className="capitalize">{room.type} Bed</span>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex items-center justify-between mt-auto">
          <div>
            <span className="text-sm text-muted-foreground font-light">From</span>
            <div className="text-2xl font-serif font-bold text-foreground">
              ${room.pricePerNight}<span className="text-sm text-muted-foreground font-sans font-light">/night</span>
            </div>
          </div>
          <Link 
            href={`/rooms/${room.id}`}
            className="bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground px-6 py-2.5 text-sm font-medium tracking-wide uppercase transition-colors"
          >
            Details
          </Link>
        </div>
      </div>
    </div>
  );
}
