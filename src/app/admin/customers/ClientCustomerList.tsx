"use client";

import { useState } from "react";
import { Users, Mail, Phone, CalendarDays, Trash2 } from "lucide-react";

export default function ClientCustomerList({ initialCustomers }: { initialCustomers: any[] }) {
  const [customers, setCustomers] = useState<any[]>(initialCustomers);

  const deleteCustomer = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer? All their bookings will also be deleted.")) return;
    
    // Optimistic Update
    const previous = [...customers];
    setCustomers(customers.filter(c => c.id !== id));
    
    try {
      const res = await fetch(`/api/admin/customers/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed");
      }
    } catch (e: any) {
      setCustomers(previous);
      alert(`Failed to delete customer: ${e.message}`);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Customers</h1>
        <p className="text-gray-500">Manage your clients and view their booking history.</p>
      </div>

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-background/50 border-b border-border">
              <tr>
                <th className="p-4 font-semibold text-gray-500">Customer Name</th>
                <th className="p-4 font-semibold text-gray-500">Contact Details</th>
                <th className="p-4 font-semibold text-gray-500">Joined Date</th>
                <th className="p-4 font-semibold text-gray-500">Total Bookings</th>
                <th className="p-4 font-semibold text-gray-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">No customers found.</td></tr>
              ) : (
                customers.map((c) => (
                  <tr key={c.id} className="hover:bg-background/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                          {(c.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold">{c.name || "Unknown Customer"}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <Mail className="w-4 h-4" /> {c.email}
                        </div>
                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                          <Phone className="w-4 h-4" /> {c.phone}
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                        <CalendarDays className="w-4 h-4" />
                        {new Date(c.created_at).toISOString().split('T')[0]}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="bg-blue-500/10 text-blue-600 font-bold px-3 py-1 rounded-full">
                        {c.total_bookings} Bookings
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button onClick={() => deleteCustomer(c.id)} className="bg-red-500/10 text-red-500 p-2 rounded-lg hover:bg-red-500/20" title="Delete Customer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
