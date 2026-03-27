import AdminLayout from "@/components/layout/AdminLayout";
import { useGetStats } from "@workspace/api-client-react";
import { DollarSign, Home, CalendarCheck, Users, TrendingUp, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetStats();

  if (isLoading) return <AdminLayout><div className="animate-pulse flex gap-6"><div className="w-full h-32 bg-muted/50 rounded" /></div></AdminLayout>;

  const cards = [
    { title: "Total Revenue", value: `$${stats?.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-green-600" },
    { title: "Available Rooms", value: `${stats?.availableRooms} / ${stats?.totalRooms}`, icon: Home, color: "text-blue-600" },
    { title: "Confirmed Bookings", value: stats?.confirmedBookings, icon: CalendarCheck, color: "text-primary" },
    { title: "Avg Occupancy", value: `${stats?.averageOccupancy}%`, icon: TrendingUp, color: "text-purple-600" },
    { title: "Pending Requests", value: stats?.pendingBookings, icon: AlertCircle, color: "text-amber-600" },
    { title: "Currently Checked-In", value: stats?.checkedInBookings, icon: Users, color: "text-indigo-600" },
  ];

  return (
    <AdminLayout>
      <div className="mb-8">
        <h2 className="text-3xl font-serif font-bold text-foreground">Welcome back, Admin</h2>
        <p className="text-muted-foreground mt-2">Here's what's happening at your property today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-card border border-border p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
                <Icon className="w-32 h-32" />
              </div>
              <div className="flex items-center gap-4 mb-4 relative z-10">
                <div className={`p-3 rounded-full bg-muted/50 ${card.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{card.title}</h3>
              </div>
              <div className="text-4xl font-serif font-bold text-foreground relative z-10">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>
    </AdminLayout>
  );
}
