"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2, User, Car, Calendar, Mail, Phone } from "lucide-react";

export default function PendingBookingsList({ bookings }: { bookings: any[] }) {
  const router = useRouter();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const updateStatus = async (id: string, status: string) => {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/bookings/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      
      if (res.ok) {
        router.refresh();
      } else {
        const error = await res.json();
        alert(`Failed: ${error.error || "Unknown error. Did you run the SQL script to add the new columns?"}`);
      }
    } catch (e) {
      alert("Failed to update booking status. Check console for details.");
    } finally {
      setProcessingId(null);
    }
  };

  if (bookings.length === 0) {
    return <div className="p-8 text-center text-gray-500">No pending bookings to review.</div>;
  }

  return (
    <div className="divide-y divide-border">
      {bookings.map((booking: any) => (
        <div key={booking.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-background transition-colors">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-500">
                #{booking.id.substring(0, 8)}
              </span>
              <span className="text-xs font-bold bg-orange-500/10 text-orange-600 px-2 py-1 rounded uppercase tracking-wider">
                {booking.payment_method.replace('_', ' ')}
              </span>
              {booking.payment_method === 'bank_transfer' && booking.payment_proof_url && (
                <a 
                  href={booking.payment_proof_url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-xs font-bold bg-blue-500/10 text-blue-600 px-2 py-1 rounded uppercase tracking-wider flex items-center gap-1 hover:bg-blue-500/20 transition-colors"
                >
                  View Receipt
                </a>
              )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <User className="w-4 h-4 text-gray-400" />
                  {booking.customer_name}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Phone className="w-4 h-4 text-gray-400" />
                  {booking.customer_phone || 'No phone'}
                </div>
                {booking.customer_email && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Mail className="w-4 h-4 text-gray-400" />
                    {booking.customer_email}
                  </div>
                )}
              </div>
              
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <Car className="w-4 h-4 text-gray-400" />
                  {booking.brand} {booking.model}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span suppressHydrationWarning>
                    {new Date(booking.start_date).toLocaleDateString('en-GB')} - {new Date(booking.end_date).toLocaleDateString('en-GB')}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-right flex flex-row md:flex-col items-center md:items-end gap-4 justify-between border-t md:border-t-0 pt-4 md:pt-0 border-border">
            <div className="font-bold text-2xl text-primary">Rs.{booking.total_amount || booking.total_price}</div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => updateStatus(booking.id, 'cancelled')}
                disabled={processingId !== null}
                className="bg-red-500/10 text-red-500 px-4 py-2 rounded-lg text-sm font-bold hover:bg-red-500/20 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {processingId === booking.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
                Reject
              </button>
              
              <button 
                onClick={() => updateStatus(booking.id, 'confirmed')}
                disabled={processingId !== null}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-md shadow-primary/20 disabled:opacity-50"
              >
                {processingId === booking.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Confirm
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
