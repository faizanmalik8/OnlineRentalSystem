"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Users, Fuel, Settings2, X, MessageCircle } from "lucide-react";

export default function FleetSection({ featuredCars, whatsappNumber, settings }: { featuredCars: any[], whatsappNumber: string, settings?: any }) {
  const [selectedCar, setSelectedCar] = useState<any | null>(null);
  const [bookingDays, setBookingDays] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    if (selectedCar) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [selectedCar]);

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
              onClick={() => { setSelectedCar(car); setBookingDays(1); setImageIndex(0); }}
              className="glass-panel glass-panel-hover rounded-2xl overflow-hidden cursor-pointer group flex flex-col h-full"
            >
              {/* Image Container */}
              <div className="relative h-48 w-full overflow-hidden bg-gray-900">
                {car.image_url ? (
                  <Image
                    src={typeof car.image_url === 'string' ? car.image_url.split(',')[0] : (Array.isArray(car.image_url) ? car.image_url[0] : car.image_url)}
                    alt={`${car.brand} ${car.model}`}
                    fill
                    className="object-contain transition-transform duration-500 group-hover:scale-110"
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
                    onClick={(e) => { e.stopPropagation(); setSelectedCar(car); setBookingDays(1); setImageIndex(0); }}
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
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center md:p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#121212] md:border md:border-white/10 md:rounded-2xl w-full h-full md:h-auto max-w-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative md:max-h-[95vh] overflow-y-auto"
              >
                <button 
                  onClick={() => setSelectedCar(null)}
                  className="absolute top-4 right-4 z-20 bg-black/50 text-white p-2 rounded-full hover:bg-primary hover:text-black transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="w-full md:w-5/12 h-[45vh] md:h-auto relative bg-gray-900 group shrink-0">
                   {selectedCar.image_url ? (
                    <>
                      <Image
                        src={(typeof selectedCar.image_url === 'string' ? selectedCar.image_url.split(',') : (Array.isArray(selectedCar.image_url) ? selectedCar.image_url : [selectedCar.image_url]))[imageIndex] || ""}
                        alt={`${selectedCar.brand} ${selectedCar.model}`}
                        fill
                        className="object-contain"
                      />
                      {(typeof selectedCar.image_url === 'string' ? selectedCar.image_url.split(',') : (Array.isArray(selectedCar.image_url) ? selectedCar.image_url : [selectedCar.image_url])).length > 1 && (
                        <>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const imgs = typeof selectedCar.image_url === 'string' ? selectedCar.image_url.split(',') : (Array.isArray(selectedCar.image_url) ? selectedCar.image_url : [selectedCar.image_url]);
                              setImageIndex(prev => (prev === 0 ? imgs.length - 1 : prev - 1));
                            }}
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 text-white w-10 h-10 md:w-8 md:h-8 rounded-full flex items-center justify-center hover:bg-primary hover:text-black opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-20"
                          >
                            &larr;
                          </button>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              const imgs = typeof selectedCar.image_url === 'string' ? selectedCar.image_url.split(',') : (Array.isArray(selectedCar.image_url) ? selectedCar.image_url : [selectedCar.image_url]);
                              setImageIndex(prev => (prev === imgs.length - 1 ? 0 : prev + 1));
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 text-white w-10 h-10 md:w-8 md:h-8 rounded-full flex items-center justify-center hover:bg-primary hover:text-black opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity z-20"
                          >
                            &rarr;
                          </button>
                          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-20">
                            {(typeof selectedCar.image_url === 'string' ? selectedCar.image_url.split(',') : (Array.isArray(selectedCar.image_url) ? selectedCar.image_url : [selectedCar.image_url])).map((_: any, idx: number) => (
                              <div key={idx} className={`w-1.5 h-1.5 rounded-full ${idx === imageIndex ? 'bg-primary' : 'bg-white/40'}`} />
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-700">No Image</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121212] md:bg-gradient-to-l md:from-[#121212] to-transparent opacity-80 z-10 pointer-events-none" />
                </div>

                <div className="w-full md:w-7/12 p-4 md:p-6 flex flex-col">
                  <div className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px] font-bold inline-block w-fit mb-2">
                    {selectedCar.category}
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-1">{selectedCar.brand} {selectedCar.model}</h3>
                  <div className="text-xl md:text-2xl font-bold text-primary mb-3">Rs {selectedCar.daily_rate}<span className="text-sm font-normal text-gray-500"> /day</span></div>
                  
                  <p className="text-gray-400 mb-4 text-xs md:text-sm line-clamp-2 md:line-clamp-none">
                    {selectedCar.description || "Experience premium comfort and reliability with this exceptional vehicle. Perfect for both city driving and long journeys."}
                  </p>

                  <div className="grid grid-cols-4 gap-2 text-[10px] md:text-xs text-gray-300 mb-4 p-3 bg-white/5 rounded-xl border border-white/5">
                    <div className="flex flex-col items-center text-center"><Settings2 className="w-3 h-3 text-primary mb-1"/> <span className="font-semibold">{selectedCar.transmission}</span></div>
                    <div className="flex flex-col items-center text-center"><Fuel className="w-3 h-3 text-primary mb-1"/> <span className="font-semibold">{selectedCar.fuel_type}</span></div>
                    <div className="flex flex-col items-center text-center"><Users className="w-3 h-3 text-primary mb-1"/> <span className="font-semibold">{selectedCar.seats}</span></div>
                    <div className="flex flex-col items-center text-center"><span className="font-semibold text-primary mb-1">KM</span> <span className="font-semibold">{selectedCar.free_km_per_day}</span></div>
                  </div>

                  {/* Calculator */}
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 md:p-4 mb-4">
                    <div className="flex flex-col mb-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-gray-400 text-xs font-bold uppercase tracking-wider">Duration</label>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setBookingDays(Math.max(1, bookingDays - 1))} className="w-6 h-6 rounded bg-white/10 text-white hover:bg-primary hover:text-black flex items-center justify-center font-bold text-sm">-</button>
                          <span className="font-bold text-sm w-6 text-center">{bookingDays}</span>
                          <button onClick={() => setBookingDays(bookingDays + 1)} className="w-6 h-6 rounded bg-white/10 text-white hover:bg-primary hover:text-black flex items-center justify-center font-bold text-sm">+</button>
                        </div>
                      </div>
                      
                      {/* Quick Presets (Radio Buttons) */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <div className="flex gap-3">
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs text-gray-300 hover:text-white transition-colors">
                            <input 
                              type="radio" 
                              name="preset" 
                              className="accent-primary w-3 h-3"
                              checked={bookingDays === 1}
                              onChange={() => setBookingDays(1)}
                            />
                            1 Day
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs text-gray-300 hover:text-white transition-colors">
                            <input 
                              type="radio" 
                              name="preset" 
                              className="accent-primary w-3 h-3"
                              checked={bookingDays === 7}
                              onChange={() => setBookingDays(7)}
                            />
                            1 Week
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer text-xs text-gray-300 hover:text-white transition-colors">
                            <input 
                              type="radio" 
                              name="preset" 
                              className="accent-primary w-3 h-3"
                              checked={bookingDays === 30}
                              onChange={() => setBookingDays(30)}
                            />
                            1 Month
                          </label>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-1 text-xs border-t border-white/10 pt-2">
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
                      <div className="flex justify-between text-white font-bold text-sm pt-1 border-t border-white/10">
                        <span>Total Estimated Cost</span>
                        <span className="text-primary">Rs {total}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto pb-4 md:pb-0">
                    <button 
                      onClick={(e) => handleBookNow(e, selectedCar, total, bookingDays)}
                      className="w-full py-3.5 md:py-2.5 rounded-xl font-bold text-sm text-primary-foreground bg-primary hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(234,179,8,0.2)] flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" /> Book on WhatsApp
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
