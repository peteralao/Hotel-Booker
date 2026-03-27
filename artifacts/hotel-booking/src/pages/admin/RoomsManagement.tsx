import { useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import { useGetRooms, useCreateRoom, useUpdateRoom, useDeleteRoom } from "@workspace/api-client-react";
import { Plus, Edit2, Trash2, X, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetRoomsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function RoomsManagement() {
  const { data: rooms, isLoading } = useGetRooms();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutate: createRoom, isPending: isCreating } = useCreateRoom({
    mutation: {
      onSuccess: () => {
        toast({ title: "Room Created" });
        queryClient.invalidateQueries({ queryKey: getGetRoomsQueryKey() });
        setIsModalOpen(false);
      }
    }
  });

  const { mutate: updateRoom, isPending: isUpdating } = useUpdateRoom({
    mutation: {
      onSuccess: () => {
        toast({ title: "Room Updated" });
        queryClient.invalidateQueries({ queryKey: getGetRoomsQueryKey() });
        setIsModalOpen(false);
      }
    }
  });

  const { mutate: deleteRoom } = useDeleteRoom({
    mutation: {
      onSuccess: () => {
        toast({ title: "Room Deleted" });
        queryClient.invalidateQueries({ queryKey: getGetRoomsQueryKey() });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      name: fd.get("name") as string,
      type: fd.get("type") as "standard" | "deluxe" | "suite" | "penthouse",
      description: fd.get("description") as string,
      pricePerNight: parseFloat(fd.get("pricePerNight") as string),
      capacity: parseInt(fd.get("capacity") as string),
      size: parseFloat(fd.get("size") as string),
      floor: parseInt(fd.get("floor") as string),
      imageUrl: fd.get("imageUrl") as string,
      isAvailable: fd.get("isAvailable") === 'true'
    };

    if (editingRoom) {
      updateRoom({ id: editingRoom.id, data });
    } else {
      createRoom({ data });
    }
  };

  const openModal = (room?: any) => {
    setEditingRoom(room || null);
    setIsModalOpen(true);
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-serif font-bold text-foreground">Rooms Management</h2>
          <p className="text-muted-foreground mt-1">Manage your property's inventory.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 font-semibold uppercase tracking-wider flex items-center gap-2 shadow-md transition-all"
        >
          <Plus className="w-5 h-5" /> Add New Room
        </button>
      </div>

      <div className="bg-card border border-border shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground border-b border-border">
              <th className="p-4 font-semibold">Room</th>
              <th className="p-4 font-semibold">Type</th>
              <th className="p-4 font-semibold">Price/Night</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></td></tr>
            ) : rooms?.map(room => (
              <tr key={room.id} className="border-b border-border hover:bg-muted/20 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={room.imageUrl || "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=100&h=100&fit=crop"} alt="" className="w-12 h-12 object-cover" />
                    <div>
                      <div className="font-bold text-foreground font-serif">{room.name}</div>
                      <div className="text-xs text-muted-foreground">Floor {room.floor}</div>
                    </div>
                  </div>
                </td>
                <td className="p-4 capitalize text-sm">{room.type}</td>
                <td className="p-4 text-sm font-semibold">${room.pricePerNight}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs font-bold uppercase rounded-full ${room.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {room.isAvailable ? 'Available' : 'Booked'}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button onClick={() => openModal(room)} className="p-2 text-muted-foreground hover:text-primary transition-colors"><Edit2 className="w-4 h-4" /></button>
                  <button 
                    onClick={() => { if(confirm("Delete this room?")) deleteRoom({ id: room.id }) }} 
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                  ><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-card w-full max-w-2xl border border-border shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-border sticky top-0 bg-card z-10">
              <h3 className="text-xl font-serif font-bold">{editingRoom ? 'Edit Room' : 'Add New Room'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground"><X /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Room Name</label>
                  <input name="name" defaultValue={editingRoom?.name} required className="w-full border border-border p-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Type</label>
                  <select name="type" defaultValue={editingRoom?.type || "standard"} className="w-full border border-border p-2.5 outline-none focus:border-primary bg-transparent">
                    <option value="standard">Standard</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="suite">Suite</option>
                    <option value="penthouse">Penthouse</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Price per Night ($)</label>
                  <input name="pricePerNight" type="number" step="0.01" defaultValue={editingRoom?.pricePerNight} required className="w-full border border-border p-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Capacity</label>
                  <input name="capacity" type="number" defaultValue={editingRoom?.capacity} required className="w-full border border-border p-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Size (m²)</label>
                  <input name="size" type="number" defaultValue={editingRoom?.size} required className="w-full border border-border p-2.5 outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Floor</label>
                  <input name="floor" type="number" defaultValue={editingRoom?.floor} required className="w-full border border-border p-2.5 outline-none focus:border-primary" />
                </div>
              </div>
              
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Image URL</label>
                <input name="imageUrl" defaultValue={editingRoom?.imageUrl} placeholder="https://..." required className="w-full border border-border p-2.5 outline-none focus:border-primary" />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold mb-2">Description</label>
                <textarea name="description" defaultValue={editingRoom?.description} required rows={4} className="w-full border border-border p-2.5 outline-none focus:border-primary resize-none" />
              </div>

              {editingRoom && (
                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" name="isAvailable" value="true" defaultChecked={editingRoom.isAvailable} className="w-5 h-5 accent-primary" />
                    <span className="font-semibold text-sm uppercase tracking-wider">Is Available to Book</span>
                  </label>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-border">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 border border-border font-semibold uppercase tracking-wider text-sm hover:bg-muted">Cancel</button>
                <button type="submit" disabled={isCreating || isUpdating} className="px-6 py-2.5 bg-primary text-primary-foreground font-semibold uppercase tracking-wider text-sm hover:bg-primary/90 flex items-center gap-2">
                  {(isCreating || isUpdating) ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
