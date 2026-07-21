import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck, MapPin } from "lucide-react";
import { supabase } from "@/lib/supabase";
export const dynamic = "force-dynamic";

async function getCar(id: string) {
  try {
    const { data, error } = await supabase.from("cars").select("*").eq("id", id).single();
    if (error) return null;
    return data;
  } catch (e) {
    return null;
  }
}

export default async function CarDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const car = await getCar(id);

  if (!car) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Car Not Found</h1>
          <p className="text-gray-500 mb-8">We couldn't find the vehicle you're looking for.</p>
          <Link href="/cars" className="bg-foreground text-background px-6 py-3 rounded-xl font-bold hover:bg-primary hover:text-primary-foreground transition-colors">
            Back to Fleet
          </Link>
        </div>
      </div>
    );
  }

  const images = car.image_url ? car.image_url.split(',') : [];
  const mainImage = images.length > 0 ? images[0] : null;
  const secondaryImages = images.slice(1);

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        
        <Link href="/cars" className="inline-flex items-center gap-2 text-gray-500 hover:text-foreground font-semibold mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5" /> Back to Fleet
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Main Content (Images & Details) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {images.length > 0 ? (
                  images.map((img: string, idx: number) => (
                    <div key={idx} className="shrink-0 w-full bg-gray-100 dark:bg-gray-800 rounded-3xl h-[400px] md:h-[500px] flex items-center justify-center relative overflow-hidden border border-border snap-center">
                      <img src={img} alt={`${car.brand} ${car.model} view ${idx + 1}`} className="w-full h-full object-cover" />
                      
                      {/* Tags only on the first image to keep it clean */}
                      {idx === 0 && (
                        <div className="absolute top-6 left-6 flex gap-2">
                          <span className="bg-white dark:bg-background px-4 py-2 rounded-full text-sm font-bold shadow-sm uppercase tracking-wider">
                            {car.category}
                          </span>
                          {car.is_available ? (
                            <span className="bg-primary/20 text-primary-foreground dark:text-primary px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-sm">
                              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                              Available Now
                            </span>
                          ) : (
                            <span className="bg-orange-500/20 text-orange-600 px-4 py-2 rounded-full text-sm font-bold shadow-sm flex flex-col items-center">
                              <span>Currently Booked</span>
                              {car.available_from && (
                                <span className="text-[10px] opacity-80 uppercase tracking-wider">Until {new Date(car.available_from).toLocaleDateString()}</span>
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="shrink-0 w-full bg-gray-100 dark:bg-gray-800 rounded-3xl h-[400px] md:h-[500px] flex items-center justify-center relative overflow-hidden border border-border snap-center">
                    <span className="font-bold text-gray-400 text-3xl opacity-50">No Image</span>
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="text-center text-sm text-gray-400 font-medium">
                  ← Swipe to see more images →
                </div>
              )}
            </div>

            {/* Title & Specs */}
            <div>
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-2">{car.brand} {car.model}</h1>
                <p className="text-xl text-gray-500 font-medium">{car.year} • {car.color}</p>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <SpecCard label="Transmission" value={car.transmission} icon={<SettingsIcon />} />
                <SpecCard label="Fuel Type" value={car.fuel_type} icon={<DropIcon />} />
                <SpecCard label="Seats" value={car.seats?.toString()} icon={<UsersIcon />} />
                <SpecCard label="Free Mileage" value={`${car.free_km_per_day || 200} km/day`} icon={<GaugeIcon />} />
              </div>
            </div>

            {/* Description */}
            <div className="prose dark:prose-invert max-w-none">
              <h2 className="text-2xl font-bold mb-4">Vehicle Description</h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                {car.description || `Experience the thrill of driving the ${car.year} ${car.brand} ${car.model}. This ${car.category?.toLowerCase()} is perfectly maintained and ready for your next adventure.`}
              </p>
            </div>
            
            {car.terms_and_conditions && (
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-6 mt-8 text-orange-800 dark:text-orange-400">
                <h3 className="font-bold mb-2">Terms & Conditions</h3>
                <p className="text-sm whitespace-pre-wrap">{car.terms_and_conditions}</p>
              </div>
            )}
          </div>

          {/* Booking Widget */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-3xl p-8 sticky top-24 shadow-xl shadow-gray-200/50 dark:shadow-none">
              <div className="mb-6 pb-6 border-b border-border flex justify-between items-end">
                <div>
                  <span className="text-4xl font-bold">Rs.{car.daily_rate}</span>
                  <span className="text-gray-500 font-medium">/ day</span>
                </div>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-orange-600">
                  <span>Security Deposit</span>
                  <span className="font-semibold">Rs.{car.security_deposit || '0'}</span>
                </div>
                <div className="flex justify-between text-gray-500 text-sm">
                  <span>Extra Km Charge</span>
                  <span>Rs.{car.extra_km_charge || '0'}/km</span>
                </div>
              </div>

              {car.is_available ? (
                <Link 
                  href={`/checkout?car=${car.id}`}
                  className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg shadow-primary/30"
                >
                  Book This Car
                </Link>
              ) : (
                <button 
                  disabled
                  className="w-full bg-gray-200 dark:bg-gray-800 text-gray-500 py-4 rounded-xl font-bold text-lg flex items-center justify-center cursor-not-allowed flex-col leading-tight"
                >
                  <span>Not Available</span>
                  {car.available_from && (
                    <span className="text-xs font-normal">Booked until {new Date(car.available_from).toLocaleDateString()}</span>
                  )}
                </button>
              )}

              <div className="mt-6 flex flex-col gap-3 text-sm text-gray-500">
                <div className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-green-500" /> Fully insured & verified</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-primary" /> Free cancellation up to 24h</div>
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-blue-500" /> Pick up at central location</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function SpecCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-2">
      <div className="text-primary w-6 h-6">{icon}</div>
      <div>
        <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">{label}</div>
        <div className="font-bold text-lg">{value}</div>
      </div>
    </div>
  );
}

// Icons
function SettingsIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg> }
function DropIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg> }
function UsersIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> }
function GaugeIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg> }
