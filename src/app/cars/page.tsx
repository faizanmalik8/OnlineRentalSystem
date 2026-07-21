import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, MapPin } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getCars(searchParams: { [key: string]: string | string[] | undefined }) {
  try {
    let query = supabase.from("cars").select("*");
    
    // Apply filters from searchParams
    const q = searchParams.q;
    if (q && typeof q === 'string') {
      const searchTerm = q.toLowerCase().trim();
      
      if (searchTerm === 'available') {
        query = query.eq('is_available', true);
      } else if (searchTerm === 'booked') {
        query = query.eq('is_available', false);
      } else {
        let orQuery = `brand.ilike.%${searchTerm}%,model.ilike.%${searchTerm}%`;
        if (!isNaN(Number(searchTerm)) && searchTerm !== '') {
          orQuery += `,daily_rate.lte.${Number(searchTerm)}`;
        }
        query = query.or(orQuery);
      }
    }

    const category = searchParams.category;
    if (category && typeof category === 'string') {
      query = query.eq('category', category);
    }
    
    const transmission = searchParams.transmission;
    if (transmission && typeof transmission === 'string') {
      query = query.eq('transmission', transmission);
    }
    
    const { data, error } = await query;
    if (error) {
      console.error(error);
      return [];
    }
    return data;
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function CarsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const resolvedParams = await searchParams;
  const cars = await getCars(resolvedParams);

  // Extract current filters for UI state
  const currentCategory = resolvedParams.category as string || '';
  const currentTransmission = resolvedParams.transmission as string || '';

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tighter mb-4">Our Fleet</h1>
          <p className="text-lg text-gray-500 max-w-2xl">
            Choose the perfect vehicle for your journey. From economical city cars to premium SUVs, all maintained to the highest standards.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="w-full md:w-64 shrink-0">
            <div className="bg-card border border-border p-6 rounded-2xl sticky top-24">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <SettingsIcon /> Filters
                </h3>
                {(currentCategory || currentTransmission) && (
                  <Link href="/cars" className="text-xs font-semibold text-primary hover:underline">
                    Clear All
                  </Link>
                )}
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="font-semibold text-sm text-gray-500 mb-3 tracking-wider uppercase">Category</h4>
                  <div className="space-y-2">
                    {['Economy', 'Sedan', 'SUV', 'Luxury'].map(cat => {
                      const isActive = currentCategory === cat;
                      const newParams = new URLSearchParams();
                      if (currentTransmission) newParams.set('transmission', currentTransmission);
                      if (!isActive) newParams.set('category', cat);
                      
                      return (
                        <Link key={cat} href={`/cars?${newParams.toString()}`} className="flex items-center gap-2 cursor-pointer group">
                          <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isActive ? 'bg-primary border-primary' : 'border-border group-hover:border-primary bg-primary/5'}`}>
                            {isActive && <CheckCircle2 className="w-4 h-4 text-primary-foreground" />}
                          </div>
                          <span className={`font-medium ${isActive ? 'text-foreground' : 'text-gray-500 group-hover:text-foreground'}`}>{cat}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-sm text-gray-500 mb-3 tracking-wider uppercase">Transmission</h4>
                  <div className="space-y-2">
                    {['Automatic', 'Manual'].map(trans => {
                      const isActive = currentTransmission === trans;
                      const newParams = new URLSearchParams();
                      if (currentCategory) newParams.set('category', currentCategory);
                      if (!isActive) newParams.set('transmission', trans);
                      
                      return (
                        <Link key={trans} href={`/cars?${newParams.toString()}`} className="flex items-center gap-2 cursor-pointer group">
                          <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isActive ? 'bg-primary border-primary' : 'border-border group-hover:border-primary bg-primary/5'}`}>
                            {isActive && <CheckCircle2 className="w-4 h-4 text-primary-foreground" />}
                          </div>
                          <span className={`font-medium ${isActive ? 'text-foreground' : 'text-gray-500 group-hover:text-foreground'}`}>{trans}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Cars Grid */}
          <div className="flex-1">
            {cars.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-12 text-center flex flex-col items-center justify-center h-64">
                <CarIcon />
                <h3 className="text-xl font-bold mt-4 mb-2">No Cars Found</h3>
                <p className="text-gray-500 max-w-md">
                  We couldn't find any vehicles matching your selected filters.
                </p>
                <Link href="/cars" className="mt-4 bg-primary text-primary-foreground px-6 py-2 rounded-full font-bold hover:bg-primary/90">
                  Clear Filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {cars.map((car: any) => {
                  const mainImage = car.image_url ? car.image_url.split(',')[0] : null;
                  
                  return (
                    <div key={car.id} className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-colors group flex flex-col shadow-sm hover:shadow-lg">
                      <div className="h-56 bg-gray-100 dark:bg-gray-800 relative p-4 flex flex-col justify-between overflow-hidden">
                        <div className="flex justify-between items-start relative z-10">
                          <span className="bg-white dark:bg-background px-3 py-1 rounded-full text-xs font-bold shadow-sm uppercase tracking-wider">
                            {car.category}
                          </span>
                          {car.is_available ? (
                            <span className="bg-primary/20 text-primary-foreground dark:text-primary px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                              Available
                            </span>
                          ) : (
                            <span className="bg-orange-500/20 text-orange-600 px-3 py-1 rounded-full text-xs font-bold shadow-sm flex flex-col items-center leading-tight text-center">
                              <span>Booked</span>
                              {car.available_from && (
                                <span className="text-[10px] opacity-80 whitespace-nowrap">Until {new Date(car.available_from).toLocaleDateString()}</span>
                              )}
                            </span>
                          )}
                        </div>
                        
                        <div className="absolute inset-0 flex items-center justify-center pt-8">
                          {mainImage ? (
                            <img 
                              src={mainImage} 
                              alt={`${car.brand} ${car.model}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-48 h-24 bg-gray-300 dark:bg-gray-700 rounded-xl flex items-center justify-center shadow-lg rotate-[-2deg]">
                              <span className="font-bold text-gray-500 text-lg">{car.brand}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="p-6 flex-1 flex flex-col bg-card relative z-10">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-2xl font-bold tracking-tight">{car.brand} {car.model}</h3>
                            <p className="text-gray-500 font-medium">{car.year} • {car.color}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-3xl font-bold">Rs.{car.daily_rate}</span>
                            <span className="text-gray-500 text-sm block">/ day</span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 text-sm font-medium text-gray-600 dark:text-gray-400 flex-1">
                          <div className="flex items-center gap-2">
                            <SettingsIcon className="w-4 h-4 text-primary" /> {car.transmission}
                          </div>
                          <div className="flex items-center gap-2">
                            <DropIcon className="w-4 h-4 text-primary" /> {car.fuel_type}
                          </div>
                          <div className="flex items-center gap-2">
                            <UsersIcon className="w-4 h-4 text-primary" /> {car.seats} Seats
                          </div>
                          <div className="flex items-center gap-2">
                            <GaugeIcon className="w-4 h-4 text-primary" /> {car.mileage_limit} km/day
                          </div>
                        </div>
                        
                        <Link 
                          href={`/cars/${car.id}`}
                          className="w-full bg-foreground text-background py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary hover:text-primary-foreground transition-all active:scale-[0.98]"
                        >
                          View Details <ArrowRight className="w-5 h-5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Icons
function SettingsIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg> }
function DropIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg> }
function UsersIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> }
function GaugeIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg> }
function CarIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a2 2 0 0 0-1.6-.8H8.3a2 2 0 0 0-1.6.8L4 11l-5.16.86a1 1 0 0 0-.84.99V16h3m10 0a2 2 0 1 1-4 0m4 0a2 2 0 1 0-4 0m-8 0a2 2 0 1 1-4 0m4 0a2 2 0 1 0-4 0"/></svg> }
