import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, BedDouble, CalendarCheck, LogOut, Hotel } from "lucide-react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Rooms", path: "/admin/rooms", icon: BedDouble },
    { name: "Bookings", path: "/admin/bookings", icon: CalendarCheck },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col fixed inset-y-0 left-0 z-10 shadow-xl">
        <div className="h-20 flex items-center px-6 border-b border-sidebar-border bg-sidebar-accent/50">
          <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold tracking-wider hover:text-primary transition-colors">
            <Hotel className="w-6 h-6 text-primary" />
            <span>THE GRAND</span>
          </Link>
        </div>
        
        <nav className="flex-1 py-8 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all ${
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md" 
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <Link href="/" className="flex items-center gap-3 px-4 py-3 text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent rounded-md transition-colors">
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Exit Admin</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 min-h-screen flex flex-col relative">
        {/* Background Texture */}
        <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/admin-bg.png)`, backgroundSize: 'cover' }} />
        
        <header className="h-20 bg-background border-b border-border flex items-center px-8 z-10 sticky top-0 shadow-sm">
          <h1 className="text-2xl font-serif font-bold text-foreground">Management Portal</h1>
        </header>
        
        <div className="p-8 z-10 flex-1 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
