"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Filter, Printer, MessageCircle, FileText, CheckCircle, Loader2, Edit, Trash2 } from "lucide-react";

export default function WalkInBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const url = new URL("/api/admin/walk-in-bookings", window.location.origin);
      if (search) url.searchParams.append("search", search);
      
      const res = await fetch(url.toString());
      if (res.ok) {
        const data = await res.json();
        setBookings(data || []);
      }
    } catch (error) {
      console.error("Failed to fetch bookings", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [search]);

  const filteredBookings = bookings.filter((b: any) => {
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    return true;
  });

  // Group bookings by Date
  const groupedBookings = filteredBookings.reduce((groups: any, booking: any) => {
    const date = new Date(booking.rental_date_time || booking.created_at).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(booking);
    return groups;
  }, {});

  const handleMarkReturned = async (id: string) => {
    const kms = prompt("Enter KMs Driven (optional):", "0");
    if (kms === null) return;

    try {
      const payload = {
        status: "completed",
        checkin: {
          dateIn: new Date().toISOString().slice(0, 10),
          timeIn: new Date().toTimeString().slice(0, 5),
          kmsDriven: kms || "0"
        }
      };
      const res = await fetch(`/api/admin/walk-in-bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert("Marked as returned successfully.");
        fetchBookings();
      } else {
        alert("Failed to update status.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this booking? This action cannot be undone.")) return;

    try {
      const res = await fetch(`/api/admin/walk-in-bookings/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchBookings();
      } else {
        alert("Failed to delete booking.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred.");
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Walk-in Bookings</h1>
          <p className="text-gray-500">Manage your in-person rental agreements</p>
        </div>
        <Link 
          href="/admin/walk-in-bookings/new"
          className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shrink-0 justify-center"
        >
          <Plus className="w-5 h-5" /> New Booking
        </Link>
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden mb-6">
        <div className="p-4 border-b border-border flex flex-col md:flex-row gap-4 justify-between bg-gray-50/50 dark:bg-gray-900/50">
          <div className="relative w-full md:max-w-md">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by rental no, name, NIC, mobile..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-background border border-border rounded-xl pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="relative">
              <Filter className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select 
                className="bg-background border border-border rounded-xl pl-10 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-card border border-border rounded-2xl">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          Loading bookings...
        </div>
      ) : Object.keys(groupedBookings).length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-card border border-border rounded-2xl">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-xl font-medium text-gray-900 dark:text-gray-100">No bookings found</p>
          <p className="text-sm mt-2">Create a new walk-in booking to get started or try adjusting your filters.</p>
        </div>
      ) : (
        Object.entries(groupedBookings).map(([date, dateBookings]: [string, any]) => (
          <div key={date} className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden mb-6">
            <div className="bg-gray-100/50 dark:bg-gray-900/50 px-6 py-4 border-b border-border">
              <h3 className="font-bold text-gray-700 dark:text-gray-300">{date}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-gray-500 text-sm bg-gray-50/30 dark:bg-gray-900/30">
                    <th className="p-4 font-semibold">Rental No.</th>
                    <th className="p-4 font-semibold">Hirer</th>
                    <th className="p-4 font-semibold">Vehicle</th>
                    <th className="p-4 font-semibold">Date Out</th>
                    <th className="p-4 font-semibold">Balance</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dateBookings.map((booking: any) => (
                    <tr key={booking.id} className="border-b border-border hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                      <td className="p-4 font-medium">{booking.rental_no}</td>
                      <td className="p-4">
                        <div className="font-medium">{booking.hirer?.name || 'N/A'}</div>
                        <div className="text-xs text-gray-500">{booking.hirer?.mobileNo || 'N/A'}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium">{booking.vehicle?.make} {booking.vehicle?.model}</div>
                        <div className="text-xs text-gray-500">{booking.vehicle?.regNo || 'N/A'}</div>
                      </td>
                      <td className="p-4 text-gray-600 dark:text-gray-400">
                        {booking.checkout?.dateOut} {booking.checkout?.timeOut}
                      </td>
                      <td className="p-4 font-semibold text-red-500">
                        Rs. {booking.rate?.balance || '0'}
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          booking.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                          booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                          'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {booking.status !== 'completed' && booking.status !== 'cancelled' && (
                            <button 
                              onClick={() => handleMarkReturned(booking.id)}
                              title="Mark as Returned"
                              className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                            >
                              <CheckCircle className="w-5 h-5" />
                            </button>
                          )}
                          <Link 
                            href={`/admin/walk-in-bookings/${booking.id}/print`}
                            title="Print Agreement"
                            className="p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 rounded-lg transition-colors"
                          >
                            <Printer className="w-5 h-5" />
                          </Link>
                          <Link 
                            href={`/admin/walk-in-bookings/${booking.id}/edit`}
                            title="Edit Agreement"
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          >
                            <Edit className="w-5 h-5" />
                          </Link>
                          <button 
                            onClick={() => handleDelete(booking.id)}
                            title="Delete Agreement"
                            className="p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
