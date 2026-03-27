import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { format, addDays } from "date-fns";
import { Check, Star, Users, Square, Bed, Info, Loader2 } from "lucide-react";
import PublicLayout from "@/components/layout/PublicLayout";
import { useGetRoom, useCheckRoomAvailability, useCreateBooking } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function RoomDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: room, isLoading: roomLoading, error } = useGetRoom(parseInt(id!));
  
  // Booking Form State
  const [checkIn, setCheckIn] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [checkOut, setCheckOut] = useState(format(addDays(new Date(), 2), 'yyyy-MM-dd'));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const { data: availability, isFetching: checkingAvailability } = useCheckRoomAvailability(parseInt(id!), {
    checkIn,
    checkOut
  }, {
    query: {
      enabled: !!room && checkIn !== "" && checkOut !== "",
    }
  });

  const { mutate: createBooking, isPending: isBooking } = useCreateBooking({
    mutation: {
      onSuccess: (data) => {
        toast({
          title: "Booking Successful!",
          description: `Your confirmation code is ${data.confirmationCode}`,
        });
        setLocation(`/booking-confirmation/${data.id}`);
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "Booking Failed",
          description: err.message || "Please check your details and try again.",
        });
      }
    }
  });

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!availability?.available) {
      toast({
        variant: "destructive",
        title: "Room Not Available",
        description: "Please select different dates.",
      });
      return;
    }
    
    createBooking({
      data: {
        roomId: parseInt(id!),
        checkIn,
        checkOut,
        adults,
        children,
        guestName,
        guestEmail,
        guestPhone,
        specialRequests
      }
    });
  };

  if (roomLoading) return <PublicLayout><div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div></PublicLayout>;
  if (error || !room) return <PublicLayout><div className="min-h-screen flex items-center justify-center"><h1 className="text-2xl font-serif">Room Not Found</h1></div></PublicLayout>;

  const image = room.imageUrl || room.images?.[0] || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop";
  const nights = Math.max(1, Math.floor((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)));
  const totalPrice = nights * room.pricePerNight;

  return (
    <PublicLayout>
      {/* Hero Image */}
      <div className="h-[60vh] relative pt-20">
        <img src={image} alt={room.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full p-8 md:p-16">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-end gap-6">
            <div className="text-white">
              <span className="bg-primary text-primary-foreground text-xs font-bold tracking-wider uppercase px-4 py-1.5 shadow-md mb-4 inline-block">
                {room.type} Suite
              </span>
              <h1 className="text-4xl md:text-6xl font-serif font-bold mb-2">{room.name}</h1>
              <div className="flex items-center gap-2 text-primary">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-5 h-5 ${i < Math.floor(room.rating) ? 'fill-current' : 'text-white/30'}`} />
                ))}
                <span className="text-white/90 text-sm font-medium ml-2">({room.reviewCount} Reviews)</span>
              </div>
            </div>
            <div className="text-white text-right">
              <span className="text-lg font-light text-white/80">Starting from</span>
              <div className="text-4xl font-serif font-bold">${room.pricePerNight}<span className="text-lg font-sans font-light text-white/80">/night</span></div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col lg:flex-row gap-12 relative">
        {/* Main Content */}
        <div className="flex-1 space-y-12">
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-border">
            <div className="flex flex-col items-center justify-center text-center gap-2">
              <Users className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Up to {room.capacity} Guests</span>
            </div>
            <div className="flex flex-col items-center justify-center text-center gap-2">
              <Square className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{room.size} m²</span>
            </div>
            <div className="flex flex-col items-center justify-center text-center gap-2">
              <Bed className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider capitalize">{room.type} Bed</span>
            </div>
            <div className="flex flex-col items-center justify-center text-center gap-2">
              <Info className="w-8 h-8 text-primary" />
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Floor {room.floor}</span>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-serif font-bold mb-6 text-foreground">Room Overview</h2>
            <p className="text-muted-foreground leading-relaxed font-light text-lg">
              {room.description}
            </p>
          </div>

          <div>
            <h2 className="text-3xl font-serif font-bold mb-6 text-foreground">Room Amenities</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {room.amenities.map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-3 text-muted-foreground font-light">
                  <Check className="w-5 h-5 text-primary" />
                  {amenity}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Booking Form */}
        <div className="w-full lg:w-[400px]">
          <div className="bg-card border border-border p-8 shadow-xl sticky top-28">
            <h3 className="text-2xl font-serif font-bold mb-6 text-center">Reserve Your Stay</h3>
            
            <form onSubmit={handleBook} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Check In</label>
                  <input 
                    type="date" 
                    required
                    min={format(new Date(), 'yyyy-MM-dd')}
                    value={checkIn}
                    onChange={e => setCheckIn(e.target.value)}
                    className="w-full border border-border bg-background p-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" 
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Check Out</label>
                  <input 
                    type="date" 
                    required
                    min={format(addDays(new Date(checkIn || new Date()), 1), 'yyyy-MM-dd')}
                    value={checkOut}
                    onChange={e => setCheckOut(e.target.value)}
                    className="w-full border border-border bg-background p-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Adults</label>
                  <select 
                    value={adults} onChange={e => setAdults(parseInt(e.target.value))}
                    className="w-full border border-border bg-background p-3 text-sm focus:border-primary outline-none"
                  >
                    {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">Children</label>
                  <select 
                    value={children} onChange={e => setChildren(parseInt(e.target.value))}
                    className="w-full border border-border bg-background p-3 text-sm focus:border-primary outline-none"
                  >
                    {[0,1,2,3].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>

              {/* Status indicator */}
              {checkIn && checkOut && (
                <div className={`p-3 text-sm font-medium border ${availability?.available ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'} flex items-center justify-center gap-2`}>
                  {checkingAvailability ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {!checkingAvailability && availability?.available ? 'Room is Available' : null}
                  {!checkingAvailability && !availability?.available ? 'Room Unavailable for these dates' : null}
                </div>
              )}

              <hr className="border-border my-2" />

              <div>
                <input required type="text" placeholder="Full Name" value={guestName} onChange={e => setGuestName(e.target.value)} className="w-full border border-border bg-background p-3 text-sm mb-4 focus:border-primary outline-none" />
                <input required type="email" placeholder="Email Address" value={guestEmail} onChange={e => setGuestEmail(e.target.value)} className="w-full border border-border bg-background p-3 text-sm mb-4 focus:border-primary outline-none" />
                <input required type="tel" placeholder="Phone Number" value={guestPhone} onChange={e => setGuestPhone(e.target.value)} className="w-full border border-border bg-background p-3 text-sm mb-4 focus:border-primary outline-none" />
                <textarea placeholder="Special Requests (Optional)" value={specialRequests} onChange={e => setSpecialRequests(e.target.value)} className="w-full border border-border bg-background p-3 text-sm h-20 resize-none focus:border-primary outline-none" />
              </div>

              <div className="bg-muted/50 p-4 border border-border flex justify-between items-center mt-2">
                <div className="text-sm text-muted-foreground">Total ({nights} nights)</div>
                <div className="text-2xl font-serif font-bold text-primary">${totalPrice}</div>
              </div>

              <button 
                type="submit"
                disabled={!availability?.available || isBooking}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-4 font-bold tracking-widest uppercase transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isBooking ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
