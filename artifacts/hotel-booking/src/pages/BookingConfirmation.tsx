import { useParams, Link } from "wouter";
import { CheckCircle2, ChevronRight, Calendar } from "lucide-react";
import PublicLayout from "@/components/layout/PublicLayout";
import { useGetBooking } from "@workspace/api-client-react";

export default function BookingConfirmation() {
  const { id } = useParams();
  const { data: booking, isLoading } = useGetBooking(parseInt(id!));

  if (isLoading) return <PublicLayout><div className="min-h-screen flex items-center justify-center">Loading...</div></PublicLayout>;

  return (
    <PublicLayout>
      <div className="min-h-[80vh] flex items-center justify-center bg-muted/20 py-24 px-4">
        <div className="bg-card border border-border shadow-2xl max-w-2xl w-full text-center overflow-hidden">
          <div className="bg-primary p-8 text-primary-foreground">
            <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-white" />
            <h1 className="text-3xl font-serif font-bold mb-2">Booking Confirmed!</h1>
            <p className="text-white/90 font-light">Thank you, {booking?.guestName}. We look forward to hosting you.</p>
          </div>
          
          <div className="p-8">
            <div className="mb-8">
              <span className="text-sm text-muted-foreground uppercase tracking-widest block mb-1">Confirmation Code</span>
              <div className="text-3xl font-mono font-bold text-foreground tracking-widest">{booking?.confirmationCode}</div>
            </div>

            <div className="bg-muted/30 border border-border p-6 text-left mb-8 grid grid-cols-2 gap-6">
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold block mb-1">Check In</span>
                <div className="font-medium flex items-center gap-2"><Calendar className="w-4 h-4 text-primary"/> {new Date(booking?.checkIn || '').toLocaleDateString()}</div>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold block mb-1">Check Out</span>
                <div className="font-medium flex items-center gap-2"><Calendar className="w-4 h-4 text-primary"/> {new Date(booking?.checkOut || '').toLocaleDateString()}</div>
              </div>
              <div className="col-span-2 pt-4 border-t border-border">
                <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold block mb-1">Room</span>
                <div className="font-serif text-xl font-bold">{booking?.room?.name || `Room #${booking?.roomId}`}</div>
              </div>
            </div>

            <p className="text-sm text-muted-foreground mb-8">
              A confirmation email has been sent to <strong>{booking?.guestEmail}</strong>.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/" className="px-6 py-3 border border-border text-foreground hover:bg-muted font-medium uppercase tracking-wider transition-colors">
                Return Home
              </Link>
              <Link href="/bookings" className="px-6 py-3 bg-primary text-primary-foreground hover:bg-primary/90 font-medium uppercase tracking-wider transition-colors shadow-md">
                View My Bookings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
