"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Car, CalendarCheck, Users, Settings, LogOut, Menu, X, ClipboardList } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard, active: pathname === "/admin" },
    { name: "Fleet Management", href: "/admin/cars", icon: Car, active: pathname?.startsWith("/admin/cars") },
    { name: "Online Bookings", href: "/admin/bookings", icon: CalendarCheck, active: pathname?.startsWith("/admin/bookings") },
    { name: "Walk-in Bookings", href: "/admin/walk-in-bookings", icon: ClipboardList, active: pathname?.startsWith("/admin/walk-in-bookings") },
    { name: "Customers", href: "/admin/customers", icon: Users, active: pathname?.startsWith("/admin/customers") },
    { name: "Settings", href: "/admin/settings", icon: Settings, active: pathname?.startsWith("/admin/settings") },
  ];

  if (pathname === "/admin/login") {
    return (
      <div className="admin-theme min-h-screen bg-background text-foreground">
        {children}
      </div>
    );
  }

  return (
    <div className="admin-theme flex h-screen bg-background text-foreground flex-col md:flex-row font-sans">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-border bg-card print:hidden">
        <div className="font-bold text-xl tracking-tighter">Rent<span className="text-primary">Sys</span></div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`w-64 border-r border-border bg-card flex-col absolute md:relative z-50 h-full transition-transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} flex print:hidden`}>
        <div className="h-20 hidden md:flex items-center px-6 border-b border-border">
          <div className="font-bold text-2xl tracking-tighter">Rent<span className="text-primary">Sys</span> <span className="text-sm font-normal text-gray-500 uppercase tracking-widest ml-1">Admin</span></div>
        </div>
        
        <nav className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link 
                key={item.name} 
                href={item.href} 
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${item.active ? 'bg-primary/10 text-primary font-bold border border-primary/20' : 'hover:bg-muted text-gray-700'}`}
              >
                <Icon className="w-5 h-5" /> {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <button 
            onClick={async () => {
              const { createClient } = await import('@/utils/supabase/client');
              const supabase = createClient();
              await supabase.auth.signOut();
              window.location.href = '/admin/login';
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 text-red-500 font-medium transition-colors"
          >
            <LogOut className="w-5 h-5" /> Exit Admin
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto w-full print:bg-white print:overflow-visible">
        <header className="h-20 border-b border-border bg-card hidden md:flex items-center justify-between px-8 sticky top-0 z-40 print:hidden">
          <h2 className="font-bold text-xl">Admin Control Panel</h2>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">
              A
            </div>
          </div>
        </header>
        <div className="p-4 md:p-8 max-w-full print:p-0">
          {children}
        </div>
      </main>

      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}
    </div>
  );
}
