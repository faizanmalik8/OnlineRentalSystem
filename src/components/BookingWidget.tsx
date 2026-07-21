"use client";

import { useState } from "react";
import { Calendar as CalendarIcon, CheckCircle2 } from "lucide-react";

export default function BookingWidget({ car }: { car: any }) {
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [withDriver, setWithDriver] = useState(false);

  // Simple calculation for demo
  const calculateDays = () => {
    if (!pickupDate || !returnDate) return 0;
    const start = new Date(pickupDate);
    const end = new Date(returnDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const days = calculateDays();
  const driverFee = withDriver ? 30 * days : 0;
  const total = (days * car.daily_rate) + driverFee;

  return (
    <div className="bg-card border border-border p-6 rounded-3xl shadow-lg sticky top-24">
      <h3 className="text-2xl font-bold mb-6">Book this Car</h3>
      
      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Pickup Date & Time</label>
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="datetime-local" 
              className="w-full bg-background border border-border rounded-xl py-3 pl-10 pr-4 text-sm font-medium focus:outline-none focus:border-primary transition-colors"
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Return Date & Time</label>
          <div className="relative">
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="datetime-local" 
              className="w-full bg-background border border-border rounded-xl py-3 pl-10 pr-4 text-sm font-medium focus:outline-none focus:border-primary transition-colors"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
            />
          </div>
        </div>

        <label className="flex items-center gap-3 p-3 border border-border rounded-xl cursor-pointer hover:bg-background transition-colors">
          <input 
            type="checkbox" 
            className="w-5 h-5 rounded text-primary focus:ring-primary accent-primary"
            checked={withDriver}
            onChange={(e) => setWithDriver(e.target.checked)}
          />
          <div>
            <span className="font-semibold block text-sm">Add a Driver</span>
            <span className="text-xs text-gray-500">+$30/day</span>
          </div>
        </label>
      </div>

      <div className="bg-background rounded-xl p-4 mb-6 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">${car.daily_rate} x {days} days</span>
          <span className="font-medium">${days * car.daily_rate}</span>
        </div>
        {withDriver && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Driver Fee</span>
            <span className="font-medium">${driverFee}</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Security Deposit (Refundable)</span>
          <span className="font-medium">${car.security_deposit}</span>
        </div>
        <div className="border-t border-border pt-2 mt-2 flex justify-between items-center">
          <span className="font-bold">Total Estimate</span>
          <span className="font-bold text-2xl text-primary-foreground dark:text-primary">${total + car.security_deposit}</span>
        </div>
      </div>

      <a 
        href={days === 0 ? "#" : `/checkout?carId=${car.id}&pickup=${pickupDate}&return=${returnDate}&driver=${withDriver}&total=${total + car.security_deposit}`}
        className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-transform ${days === 0 ? 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-800' : 'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95'}`}
      >
        <CheckCircle2 className="w-5 h-5" />
        Continue to Booking
      </a>

      <p className="text-center text-xs text-gray-500 mt-4">You won't be charged yet.</p>
    </div>
  );
}
