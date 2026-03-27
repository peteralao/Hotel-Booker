import { useState } from "react";
import PublicLayout from "@/components/layout/PublicLayout";
import { useGetBookings, useCancelBooking } from "@workspace/api-client-react";
import { Search, Calendar, MapPin, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { getGetBookingsQueryKey } from "@workspace/api-client-react";

export default function Bookings() {
  const [email, setEmail] = useState("");
  const [searchedEmail, setSearchedEmail] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading } = useGetBookings(
    { guestEmail: searchedEmail },
    { query: { enabled: !!searchedEmail } }
  );

  const { mutate: cancel, isPending: isCancelling } = useCancelBooking({
    mutation: {
      onSuccess: () => {
        toast({ title: "Booking Cancelled", description: "Your reservation has been cancelled successfully." });
        queryClient.invalidateQueries({ queryKey: getGetBookingsQueryKey({ guestEmail: searchedEmail }) });
      },
      onError: () => toast({ variant: "destructive", title: "Error", description: "Could not cancel booking." })
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSearchedEmail(email);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      confirmed: "bg-green-100 text-green-800 border-green-200",
      checked_in: "bg-blue-100 text-blue-800 border-blue-200",
      checked_out: "bg-gray-100 text-gray-800 border-gray-200",
      cancelled: "bg-red-100 text-red-800 border-red-200",
    };
    return (
      <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider border rounded-full ${styles[status]}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <PublicLayout>
      <div className="bg-secondary text-secondary-foreground pt-32 pb-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-serif text-white font-bold mb-4">Manage Your Reservation</h1>
          <p className="text-secondary-foreground/70 font-light mb-8">
            Enter the email address used during booking to view or modify your reservations.
          </p>
          
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
            <input 
              type="email" 
              placeholder="Enter your email address" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="flex-1 px-6 py-4 text-foreground bg-white outline-none border-2 border-transparent focus:border-primary shadow-lg"
              required
            />
            <button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 uppercase tracking-widest font-semibold transition-all shadow-lg flex items-center justify-center gap-2">
              <Search className="w-5 h-5" />
              Find
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-16 min-h-[40vh]">
        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {!isLoading && searchedEmail && bookings?.length === 0 && (
          <div className="text-center py-16 bg-muted/30 border border-border">
            <h3 className="text-xl font-serif font-bold mb-2">No Bookings Found</h3>
            <p className="text-muted-foreground">We couldn't find any reservations associated with {searchedEmail}.</p>
          </div>
        )}

        {!isLoading && bookings && bookings.length > 0 && (
          <div className="space-y-8">
            {bookings.map(booking => (
              <div key={booking.id} className="bg-card border border-border shadow-md hover:shadow-xl transition-all flex flex-col md:flex-row overflow-hidden">
                <div className="md:w-64 shrink-0 bg-muted relative">
                  {/* stock hotel key */}
                  <img src={booking.room?.imageUrl || "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=1925&auto=format&fit=crop"} alt="Room" className="w-full h-full object-cover min-h-[200px]" />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-serif text-2xl font-bold mb-1">{booking.room?.name || `Room #${booking.roomId}`}</h3>
                      <div className="text-sm text-muted-foreground font-mono">Conf: <span className="font-bold text-foreground">{booking.confirmationCode}</span></div>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4 text-primary" />
                      <div>
                        <div className="font-semibold text-foreground">Check-in</div>
                        <div>{new Date(booking.checkIn).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4 text-primary" />
                      <div>
                        <div className="font-semibold text-foreground">Check-out</div>
                        <div>{new Date(booking.checkOut).toLocaleDateString()}</div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-border pt-4 mt-auto flex justify-between items-center">
                    <div>
                      <span className="text-sm text-muted-foreground">Total Paid: </span>
                      <span className="font-bold text-lg text-primary">${booking.totalPrice}</span>
                    </div>
                    
                    {(booking.status === 'pending' || booking.status === 'confirmed') && (
                      <button 
                        onClick={() => {
                          if(confirm("Are you sure you want to cancel this booking?")) cancel(booking.id);
                        }}
                        disabled={isCancelling}
                        className="text-destructive hover:text-destructive/80 font-semibold text-sm flex items-center gap-1 uppercase tracking-wider transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" /> Cancel 
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
