"use client";

import { useEffect, useState } from "react";
import { Check, X, RotateCcw, AlertCircle, Image as ImageIcon, Trash2 } from "lucide-react";

export default function BookingManagementPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/admin/bookings");
      if (res.ok) {
        const data = await res.json();
        setBookings(data.filter((b: any) => b.status !== 'pending'));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      await fetch(`/api/admin/bookings/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchBookings(); // Refresh data
    } catch (e) {
      alert("Failed to update status");
    }
  };

  const deleteBooking = async (id: number) => {
    if (!confirm("Are you sure you want to delete this booking?")) return;
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchBookings();
      } else {
        const err = await res.json();
        alert(`Failed: ${err.error}`);
      }
    } catch (e) {
      alert("Failed to delete booking");
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <span className="bg-orange-500/10 text-orange-600 px-3 py-1 rounded-full text-xs font-bold uppercase">Pending Review</span>;
      case 'confirmed': return <span className="bg-primary/20 text-primary-foreground dark:text-primary px-3 py-1 rounded-full text-xs font-bold uppercase">Confirmed</span>;
      case 'completed': return <span className="bg-blue-500/10 text-blue-500 px-3 py-1 rounded-full text-xs font-bold uppercase">Completed</span>;
      case 'returned': return <span className="bg-green-500/10 text-green-500 px-3 py-1 rounded-full text-xs font-bold uppercase">Returned</span>;
      case 'cancelled': return <span className="bg-red-500/10 text-red-500 px-3 py-1 rounded-full text-xs font-bold uppercase">Cancelled</span>;
      default: return <span>{status}</span>;
    }
  };

  // Group bookings by created_at (fallback to start_date if missing)
  const groupedBookings = bookings.reduce((acc, b) => {
    const dateStr = new Date(b.created_at || b.start_date).toLocaleDateString('en-GB', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(b);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Booking Management</h1>
        <p className="text-gray-500">Review, confirm, and manage customer bookings.</p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading bookings...</div>
      ) : Object.keys(groupedBookings).length === 0 ? (
        <div className="p-8 text-center text-gray-500 bg-card border border-border rounded-2xl shadow-sm">No bookings found.</div>
      ) : (
        Object.keys(groupedBookings).map((date) => (
          <div key={date} className="space-y-4">
            <h2 className="text-lg font-bold text-gray-700 dark:text-gray-300 px-2">{date}</h2>
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-background/50 border-b border-border">
                    <tr>
                      <th className="p-4 font-semibold text-gray-500">ID</th>
                      <th className="p-4 font-semibold text-gray-500">Customer</th>
                      <th className="p-4 font-semibold text-gray-500">Vehicle</th>
                      <th className="p-4 font-semibold text-gray-500">Dates</th>
                      <th className="p-4 font-semibold text-gray-500">Total</th>
                      <th className="p-4 font-semibold text-gray-500">Payment</th>
                      <th className="p-4 font-semibold text-gray-500">Status</th>
                      <th className="p-4 font-semibold text-gray-500 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {groupedBookings[date].map((b: any) => (
                      <tr key={b.id} className="hover:bg-background/50 transition-colors">
                        <td className="p-4 font-bold text-xs">...{b.id.substring(0, 8)}</td>
                        <td className="p-4">
                          <div className="font-semibold">{b.customer_name}</div>
                          <div className="text-gray-500 text-xs">{b.customer_phone}</div>
                        </td>
                        <td className="p-4 font-medium">{b.brand} {b.model}</td>
                        <td className="p-4 text-gray-500 text-xs" suppressHydrationWarning>
                          {new Date(b.start_date).toLocaleDateString('en-GB')} - <br/>
                          {new Date(b.end_date).toLocaleDateString('en-GB')}
                        </td>
                        <td className="p-4 font-bold">Rs.{b.total_amount || b.total_price}</td>
                        <td className="p-4">
                          {b.payment_method === 'bank_transfer' ? (
                            <div className="flex flex-col items-start gap-1">
                              <span className="text-xs font-bold text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded">Transfer</span>
                              {b.payment_proof_url && (
                                <a href={b.payment_proof_url} target="_blank" rel="noopener noreferrer" className="text-xs flex items-center gap-1 text-primary hover:underline">
                                  <ImageIcon className="w-3 h-3" /> View Receipt
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs font-bold text-gray-600 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">On Pickup</span>
                          )}
                        </td>
                        <td className="p-4">{getStatusBadge(b.status)}</td>
                        <td className="p-4 text-right space-x-2">
                          {b.status === 'pending' && (
                            <>
                              <button onClick={() => updateStatus(b.id, 'confirmed')} className="bg-primary text-primary-foreground p-2 rounded-lg hover:bg-primary/80" title="Confirm Payment">
                                <Check className="w-4 h-4" />
                              </button>
                              <button onClick={() => updateStatus(b.id, 'cancelled')} className="bg-red-500/10 text-red-500 p-2 rounded-lg hover:bg-red-500/20" title="Reject">
                                <X className="w-4 h-4" />
                              </button>
                            </>
                          )}
                          {b.status === 'confirmed' && (
                            <button onClick={() => updateStatus(b.id, 'returned')} className="bg-blue-500/10 text-blue-500 px-3 py-2 rounded-lg hover:bg-blue-500/20 font-bold text-xs" title="Mark as Returned">
                              Returned
                            </button>
                          )}
                          <button onClick={() => deleteBooking(b.id)} className="bg-red-500/10 text-red-500 p-2 rounded-lg hover:bg-red-500/20" title="Delete Booking">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
