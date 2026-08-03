"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Users, Fuel, Settings2, X, MessageCircle } from "lucide-react";

export default function FleetSection({ featuredCars, whatsappNumber, settings }: { featuredCars: any[], whatsappNumber: string, settings?: any }) {
  const [selectedCar, setSelectedCar] = useState<any | null>(null);
  const [bookingDays, setBookingDays] = useState(1);

  const handleBookNow = (e: React.MouseEvent, car: any, calculatedTotal?: number, days?: number) => {
    e.stopPropagation();
    let message = `Hello, I am interested in booking the ${car.brand} ${car.model}. Could you provide more details?`;
    if (calculatedTotal && days) {
      message = `Hello, I am interested in booking the ${car.brand} ${car.model} for ${days} days.\nThe calculated total is Rs ${calculatedTotal}. Could we proceed with the booking?`;
    }
    window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const calculateTotal = () => {
    if (!selectedCar) return { subtotal: 0, discount: 0, total: 0 };
    const subtotal = selectedCar.daily_rate * bookingDays;
    let discount = 0;

    if (bookingDays >= 30) {
      if (settings?.monthly_discount_type === 'percentage') {
        discount = (subtotal * (settings.monthly_discount_value || 0)) / 100;
      } else {
        discount = settings?.monthly_discount_value || 0;
      }
    } else if (bookingDays >= 7) {
      if (settings?.weekly_discount_type === 'percentage') {
        discount = (subtotal * (settings.weekly_discount_value || 0)) / 100;
      } else {
        discount = settings?.weekly_discount_value || 0;
      }
    }

    return { subtotal, discount, total: subtotal - discount };
  };

  const { subtotal, discount, total } = calculateTotal();

  return (
    <section id="fleet" className="py-24 bg-[#0a0a0a] relative">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Our Premium <span className="text-primary italic">Fleet</span></h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Choose from our carefully maintained collection of vehicles designed to meet every travel need. Every vehicle is clean, reliable, and ready for your journey.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredCars.map((car, index) => (
            <motion.div
              key={car.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              onClick={() => { setSelectedCar(car); setBookingDays(1); }}
              className="glass-panel glass-panel-hover rounded-2xl overflow-hidden cursor-pointer group flex flex-col h-full"
            >
              {/* Image Container */}
              <div className="relative h-48 w-full overflow-hidden bg-gray-900">
                {car.image_url ? (
                  <Image
                    src={typeof car.image_url === 'string' ? car.image_url.split(',')[0] : (Array.isArray(car.image_url) ? car.image_url[0] : car.image_url)}
                    alt={`${car.brand} ${car.model}`}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-700">No Image</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent opacity-60" />
                <div className="absolute bottom-3 left-3 bg-primary/20 backdrop-blur-md text-primary px-3 py-1 rounded-full text-xs font-bold border border-primary/20">
                  {car.category}
                </div>
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-xl font-bold text-white mb-1">{car.brand} {car.model}</h3>
                <div className="text-2xl font-bold text-primary mb-4">Rs {car.daily_rate}<span className="text-sm font-normal text-gray-500"> /day</span></div>
                
                <div className="grid grid-cols-2 gap-3 text-sm text-gray-400 mb-6">
                  <div className="flex items-center gap-2"><Settings2 className="w-4 h-4 text-primary" /> {car.transmission}</div>
                  <div className="flex items-center gap-2"><Fuel className="w-4 h-4 text-primary" /> {car.fuel_type}</div>
                  <div className="flex items-center gap-2"><Users className="w-4 h-4 text-primary" /> {car.seats} Seats</div>
                </div>

                <div className="mt-auto pt-4 border-t border-white/5">
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedCar(car); setBookingDays(1); }}
                    className="w-full py-3 rounded-xl font-bold text-primary-foreground bg-primary hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(234,179,8,0.2)]"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <button className="px-8 py-4 rounded-full font-bold text-white border border-white/20 hover:border-primary hover:text-primary transition-all glass-panel">
            Browse More Vehicles
          </button>
        </motion.div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {selectedCar && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCar(null)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#121212] border border-white/10 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative max-h-[90vh] overflow-y-auto"
              >
                <button 
                  onClick={() => setSelectedCar(null)}
                  className="absolute top-4 right-4 z-10 bg-black/50 text-white p-2 rounded-full hover:bg-primary hover:text-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="w-full md:w-1/2 h-64 md:h-auto relative bg-gray-900">
                   {selectedCar.image_url ? (
                    <Image
                      src={typeof selectedCar.image_url === 'string' ? selectedCar.image_url.split(',')[0] : (Array.isArray(selectedCar.image_url) ? selectedCar.image_url[0] : selectedCar.image_url)}
                      alt={`${selectedCar.brand} ${selectedCar.model}`}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-700">No Image</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121212] md:bg-gradient-to-l md:from-[#121212] to-transparent opacity-80" />
                </div>

                <div className="w-full md:w-1/2 p-8 flex flex-col">
                  <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold inline-block w-fit mb-4">
                    {selectedCar.category}
                  </div>
                  <h3 className="text-3xl font-bold text-white mb-2">{selectedCar.brand} {selectedCar.model}</h3>
                  <div className="text-3xl font-bold text-primary mb-6">Rs {selectedCar.daily_rate}<span className="text-lg font-normal text-gray-500"> /day</span></div>
                  
                  <p className="text-gray-400 mb-8 leading-relaxed">
                    {selectedCar.description || "Experience premium comfort and reliability with this exceptional vehicle. Perfect for both city driving and long journeys, offering outstanding performance and safety features."}
                  </p>

                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm text-gray-300 mb-6 p-6 bg-white/5 rounded-xl border border-white/5">
                    <div className="flex flex-col"><span className="text-gray-500 text-xs uppercase tracking-wider mb-1">Transmission</span> <span className="font-semibold flex items-center gap-2"><Settings2 className="w-4 h-4 text-primary"/> {selectedCar.transmission}</span></div>
                    <div className="flex flex-col"><span className="text-gray-500 text-xs uppercase tracking-wider mb-1">Fuel</span> <span className="font-semibold flex items-center gap-2"><Fuel className="w-4 h-4 text-primary"/> {selectedCar.fuel_type}</span></div>
                    <div className="flex flex-col"><span className="text-gray-500 text-xs uppercase tracking-wider mb-1">Seats</span> <span className="font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-primary"/> {selectedCar.seats}</span></div>
                    <div className="flex flex-col"><span className="text-gray-500 text-xs uppercase tracking-wider mb-1">Free KM</span> <span className="font-semibold">{selectedCar.free_km_per_day} km/day</span></div>
                  </div>

                  {/* Calculator */}
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-8">
                    <h4 className="font-bold mb-4 text-white">Calculate Rental Cost</h4>
                    <div className="flex flex-col mb-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="text-gray-400">Number of Days</label>
                        <div className="flex items-center gap-4">
                          <button onClick={() => setBookingDays(Math.max(1, bookingDays - 1))} className="w-8 h-8 rounded bg-white/10 text-white hover:bg-primary hover:text-black flex items-center justify-center font-bold">-</button>
                          <span className="font-bold text-lg w-8 text-center">{bookingDays}</span>
                          <button onClick={() => setBookingDays(bookingDays + 1)} className="w-8 h-8 rounded bg-white/10 text-white hover:bg-primary hover:text-black flex items-center justify-center font-bold">+</button>
                        </div>
                      </div>
                      
                      {/* Quick Presets (Radio Buttons) */}
                      <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
                        <span className="text-gray-400 text-sm">Quick Selectors:</span>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition-colors">
                            <input 
                              type="radio" 
                              name="preset" 
                              className="accent-primary w-4 h-4"
                              checked={bookingDays === 1}
                              onChange={() => setBookingDays(1)}
                            />
                            1 Day
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition-colors">
                            <input 
                              type="radio" 
                              name="preset" 
                              className="accent-primary w-4 h-4"
                              checked={bookingDays === 7}
                              onChange={() => setBookingDays(7)}
                            />
                            1 Week
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-300 hover:text-white transition-colors">
                            <input 
                              type="radio" 
                              name="preset" 
                              className="accent-primary w-4 h-4"
                              checked={bookingDays === 30}
                              onChange={() => setBookingDays(30)}
                            />
                            1 Month
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-sm border-t border-white/10 pt-4">
                      <div className="flex justify-between text-gray-400">
                        <span>Subtotal ({bookingDays} days)</span>
                        <span>Rs {subtotal}</span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-green-400">
                          <span>Discount Applied!</span>
                          <span>- Rs {discount}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-white/10">
                        <span>Total Estimated Cost</span>
                        <span className="text-primary">Rs {total}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto">
                    <button 
                      onClick={(e) => handleBookNow(e, selectedCar, total, bookingDays)}
                      className="w-full py-4 rounded-xl font-bold text-lg text-primary-foreground bg-primary hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(234,179,8,0.3)] flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-5 h-5" /> Book on WhatsApp
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
