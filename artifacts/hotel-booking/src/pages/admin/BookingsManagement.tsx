import { useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import { useGetBookings, useUpdateBooking } from "@workspace/api-client-react";
import { Edit2, Search, Loader2, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetBookingsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function BookingsManagement() {
  const [filter, setFilter] = useState("");
  const { data: bookings, isLoading } = useGetBookings(filter ? { status: filter } : undefined);
  const [editingBooking, setEditingBooking] = useState<any>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutate: updateBooking, isPending } = useUpdateBooking({
    mutation: {
      onSuccess: () => {
        toast({ title: "Booking Updated" });
        queryClient.invalidateQueries({ queryKey: getGetBookingsQueryKey() });
        setEditingBooking(null);
      }
    }
  });

  const handleUpdateStatus = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    updateBooking({
      id: editingBooking.id,
      data: {
        status: fd.get("status") as any
      }
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-amber-100 text-amber-800",
      confirmed: "bg-green-100 text-green-800",
      checked_in: "bg-blue-100 text-blue-800",
      checked_out: "bg-gray-100 text-gray-800",
      cancelled: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-serif font-bold text-foreground">Reservations</h2>
          <p className="text-muted-foreground mt-1">Manage all guest bookings and statuses.</p>
        </div>
        <div className="flex items-center gap-3 bg-card border border-border p-2 shadow-sm">
          <Search className="w-5 h-5 text-muted-foreground ml-2" />
          <select 
            value={filter} 
            onChange={e => setFilter(e.target.value)}
            className="bg-transparent border-none outline-none text-sm font-semibold uppercase tracking-wider text-foreground pr-4 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked_in">Checked In</option>
            <option value="checked_out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="bg-card border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
              <th className="p-4 font-semibold">Guest</th>
              <th className="p-4 font-semibold">Room</th>
              <th className="p-4 font-semibold">Dates</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></td></tr>
            ) : bookings?.map(booking => (
              <tr key={booking.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-foreground">{booking.guestName}</div>
                  <div className="text-xs text-muted-foreground">{booking.guestEmail}</div>
                  <div className="text-xs text-muted-foreground font-mono">#{booking.confirmationCode}</div>
                </td>
                <td className="p-4 text-sm">
                  <div className="font-serif font-bold">{booking.room?.name || `Room ${booking.roomId}`}</div>
                </td>
                <td className="p-4 text-sm">
                  <div>In: {new Date(booking.checkIn).toLocaleDateString()}</div>
                  <div>Out: {new Date(booking.checkOut).toLocaleDateString()}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs font-bold uppercase rounded-full ${getStatusColor(booking.status)}`}>
                    {booking.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => setEditingBooking(booking)} 
                    className="p-2 text-muted-foreground hover:text-primary transition-colors border border-transparent hover:border-border hover:bg-muted"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Status Modal */}
      {editingBooking && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-card w-full max-w-md border border-border shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-border">
              <h3 className="text-xl font-serif font-bold">Update Reservation</h3>
              <button onClick={() => setEditingBooking(null)} className="text-muted-foreground hover:text-foreground"><X /></button>
            </div>
            <form onSubmit={handleUpdateStatus} className="p-6 space-y-6">
              <div className="bg-muted/30 p-4 border border-border text-sm">
                <p><strong>Guest:</strong> {editingBooking.guestName}</p>
                <p><strong>Code:</strong> {editingBooking.confirmationCode}</p>
                <p><strong>Current Status:</strong> {editingBooking.status}</p>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">New Status</label>
                <select name="status" defaultValue={editingBooking.status} className="w-full border border-border p-3 outline-none focus:border-primary bg-background cursor-pointer">
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked_in">Checked In</option>
                  <option value="checked_out">Checked Out</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border">
                <button type="button" onClick={() => setEditingBooking(null)} className="px-6 py-2.5 border border-border font-semibold uppercase tracking-wider text-sm hover:bg-muted">Cancel</button>
                <button type="submit" disabled={isPending} className="px-6 py-2.5 bg-primary text-primary-foreground font-semibold uppercase tracking-wider text-sm hover:bg-primary/90 flex items-center gap-2">
                  {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
