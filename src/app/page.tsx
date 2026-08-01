import { supabase } from "@/lib/supabase";
import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import FleetSection from "@/components/home/FleetSection";
import AboutSection from "@/components/home/AboutSection";
import ReviewsCarousel from "@/components/home/ReviewsCarousel";
import Footer from "@/components/home/Footer";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Fetch top 4 available cars for the featured fleet section
  const { data: featuredCars, error } = await supabase
    .from("cars")
    .select("*")
    .eq("is_available", true)
    .order("id", { ascending: true })
    .limit(4);

  if (error) {
    console.error("Error fetching cars:", error);
  }

  const { data: settings } = await supabase
    .from("settings")
    .select("whatsapp_number, company_email, company_address, weekly_discount_type, weekly_discount_value, monthly_discount_type, monthly_discount_value")
    .limit(1)
    .single();

  const whatsappNumber = settings?.whatsapp_number || "+923000000000";
  const companyEmail = settings?.company_email || "info@balouchrentals.com";
  const companyAddress = settings?.company_address || "123 Luxury Drive, Business District, City";

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden selection:bg-primary selection:text-black">
      <Navbar whatsappNumber={whatsappNumber} />
      
      {/* 
        We use relative z-index stacking context here if needed, 
        but each section is self-contained. 
      */}
      <HeroSection whatsappNumber={whatsappNumber} />
      
      <AboutSection />
      
      <FleetSection 
        featuredCars={featuredCars || []} 
        whatsappNumber={whatsappNumber} 
        settings={settings}
      />
      
      <ReviewsCarousel />
      
      <Footer whatsappNumber={whatsappNumber} companyEmail={companyEmail} companyAddress={companyAddress} />
    </main>
  );
}
