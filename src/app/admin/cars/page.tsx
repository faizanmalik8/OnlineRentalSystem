"use client";

import { useEffect, useState } from "react";
import { Plus, Settings2, Trash2 } from "lucide-react";
import Link from "next/link";

export default function CarManagementPage() {
  const [cars, setCars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCars = async () => {
    try {
      const res = await fetch("/api/cars");
      if (res.ok) {
        setCars(await res.json());
      } else {
        setError("Failed to fetch fleet from server.");
      }
    } catch (e) {
      console.error(e);
      setError("Cannot reach backend server. Is it running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCars();
  }, []);

  const toggleAvailability = async (car: any) => {
    try {
      await fetch(`/api/cars/${car.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...car, is_available: !car.is_available }),
      });
      fetchCars();
    } catch (e) {
      alert("Failed to update availability");
    }
  };

  const deleteCar = async (id: number) => {
    if (!confirm("Are you sure you want to delete this car?")) return;
    try {
      await fetch(`/api/cars/${id}`, { method: "DELETE" });
      fetchCars();
    } catch (e) {
      alert("Failed to delete car");
    }
  };

  return (
    <div className="space-y-8 relative">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold">Fleet Management</h1>
          <p className="text-gray-500">Manage your vehicles, pricing, and availability.</p>
        </div>
        <Link 
          href="/admin/cars/new"
          className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 shadow-lg cursor-pointer relative z-30"
        >
          <Plus className="w-5 h-5" /> Add New Car
        </Link>
      </div>

      {error && (
        <div className="bg-red-500/10 text-red-500 p-4 rounded-xl font-semibold border border-red-500/20">
          {error}
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[600px]">
            <thead className="bg-background/50 border-b border-border">
              <tr>
                <th className="p-4 font-semibold text-gray-500">Vehicle</th>
                <th className="p-4 font-semibold text-gray-500">Category</th>
                <th className="p-4 font-semibold text-gray-500">Daily Rate</th>
                <th className="p-4 font-semibold text-gray-500 text-center">Available</th>
                <th className="p-4 font-semibold text-gray-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500 animate-pulse">Loading fleet...</td></tr>
              ) : cars.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-gray-500">No cars in fleet. Add one!</td></tr>
              ) : (
                cars.map((c) => (
                  <tr key={c.id} className="hover:bg-background/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {c.image_url ? (
                          <div className="w-16 h-12 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0 border border-border">
                            <img src={c.image_url.split(',')[0]} alt={`${c.brand} ${c.model}`} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div className="w-16 h-12 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xs text-gray-400 border border-border">
                            No Img
                          </div>
                        )}
                        <div>
                          <div className="font-bold whitespace-nowrap">{c.brand} {c.model}</div>
                          <div className="text-gray-500 text-xs">{c.year} • {c.color}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded-full text-xs font-bold uppercase whitespace-nowrap">
                        {c.category}
                      </span>
                    </td>
                    <td className="p-4 font-bold">Rs. {c.daily_rate}</td>
                    <td className="p-4 text-center">
                      <button 
                        onClick={() => toggleAvailability(c)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${c.is_available ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-700'}`}
                      >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${c.is_available ? 'translate-x-6' : 'translate-x-1'}`} />
                      </button>
                    </td>
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <Link href={`/admin/cars/${c.id}/edit`} className="inline-block text-gray-500 hover:text-foreground p-2 transition-colors">
                        <Settings2 className="w-4 h-4" />
                      </Link>
                      <button onClick={() => deleteCar(c.id)} className="text-red-500/50 hover:text-red-500 p-2 transition-colors">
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
