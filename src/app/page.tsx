import Link from "next/link";
import { ArrowRight, Calendar, Search } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getPopularCars() {
  try {
    const { data, error } = await supabase.from("cars").select("*").limit(3);
    if (error) return [];
    return data;
  } catch (e) {
    return [];
  }
}

export default async function Home() {
  const popularCars = await getPopularCars();

  return (
    <main className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="absolute top-0 w-full p-6 flex justify-between items-center z-10">
        <div className="font-bold text-2xl tracking-tighter text-white">
          Rent<span className="text-primary">Sys</span>
        </div>
        <nav className="flex items-center gap-6 text-white font-medium">
          <Link href="/cars" className="hover:text-primary transition-colors">
            Cars
          </Link>
          <Link href="/admin" className="hover:text-primary transition-colors">
            Admin
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-black text-white">
        {/* Background Gradient/Image Placeholder */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background" />
          <div className="w-full h-full bg-[url('https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=2115&auto=format&fit=crop')] bg-cover bg-center opacity-40" />
        </div>

        <div className="relative z-10 text-center flex flex-col items-center px-4">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
            Drive the Future,<br />
            <span className="text-primary italic">Your Way</span>
          </h1>
          <p className="text-gray-300 max-w-xl text-lg md:text-xl mb-10">
            Navigate with confidence using our premium fleet of vehicles. 
            Book your next ride in just a few taps.
          </p>

          {/* Quick Search Widget */}
          <form action="/cars" method="GET" className="bg-card text-card-foreground p-3 rounded-full flex items-center shadow-2xl w-full max-w-3xl gap-2 transition-all hover:shadow-primary/20">
            <div className="flex-1 flex items-center gap-3 px-4 py-2 w-full">
              <Search className="text-gray-400 w-5 h-5" />
              <input 
                type="text" 
                name="q"
                placeholder="Search by car name, price, or availability..." 
                className="bg-transparent border-none outline-none font-medium text-sm w-full" 
              />
            </div>
            <button 
              type="submit"
              className="bg-primary text-primary-foreground px-6 py-4 rounded-full font-bold hover:bg-primary/90 transition-transform active:scale-95 flex items-center justify-center gap-2 w-auto shrink-0"
            >
              <Search className="w-5 h-5 hidden md:block" />
              <span className="inline">Search</span>
            </button>
          </form>
        </div>
      </section>

      {/* Popular Cars Preview */}
      <section className="py-20 px-6 max-w-7xl mx-auto w-full">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold mb-2">Popular Cars</h2>
            <p className="text-gray-500">Discover our most rented vehicles</p>
          </div>
          <Link href="/cars" className="text-primary font-semibold flex items-center gap-1 hover:gap-2 transition-all">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {popularCars.length === 0 ? (
          <div className="text-center p-12 text-gray-500 bg-card rounded-3xl border border-border">
            No cars available at the moment.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {popularCars.map((car) => {
              const mainImage = car.image_url ? car.image_url.split(',')[0] : null;
              
              return (
                <div key={car.id} className="bg-card rounded-3xl p-6 shadow-sm border border-border hover:shadow-xl hover:border-primary/50 transition-all group flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-xl">{car.brand} {car.model}</h3>
                      <p className="text-gray-500 text-sm">{car.category}</p>
                    </div>
                    {car.is_available ? (
                      <div className="bg-primary/10 text-primary-foreground dark:text-primary px-3 py-1 rounded-full text-xs font-bold">
                        Available
                      </div>
                    ) : (
                      <div className="flex flex-col items-end">
                        <div className="bg-orange-500/10 text-orange-600 px-3 py-1 rounded-full text-xs font-bold">
                          Booked
                        </div>
                        {car.available_from && (
                          <div className="text-[10px] text-gray-500 font-medium mt-1">
                            Until {new Date(car.available_from).toLocaleDateString('en-GB')}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="h-48 relative mb-6 w-full flex items-center justify-center bg-gray-50 dark:bg-gray-900 rounded-xl overflow-hidden">
                    {mainImage ? (
                      <img 
                        src={mainImage} 
                        alt={`${car.brand} ${car.model}`} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <span className="text-gray-400 font-bold">No Image</span>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center pt-4 border-t border-border mt-auto">
                    <div>
                      <span className="text-2xl font-bold">Rs.{car.daily_rate}</span>
                      <span className="text-gray-500 text-sm"> / day</span>
                    </div>
                    <Link href={`/cars/${car.id}`} className="bg-foreground text-background px-6 py-2 rounded-full font-semibold hover:bg-primary hover:text-primary-foreground transition-colors">
                      View
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
