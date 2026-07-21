"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, X, Upload, CalendarDays, Building2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

function CheckoutForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const carId = searchParams.get("car");

  const [car, setCar] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    startDate: "",
    endDate: "",
    paymentMethod: "pay_on_pickup",
  });

  // Image upload state for payment proof
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!carId) {
      setError("No car selected for booking.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch Car
        const { data: carData, error: carError } = await supabase.from("cars").select("*").eq("id", carId).single();
        if (carError) throw carError;
        if (carData) setCar(carData);
        else setError("Car not found.");

        // Fetch Settings
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const settingsData = await res.json();
          setSettings(settingsData);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load details");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [carId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProofFile(file);
      setProofPreview(URL.createObjectURL(file));
    }
  };

  // Quick Select Dates
  const setQuickDates = (days: number) => {
    const start = new Date();
    // Format YYYY-MM-DD
    const startStr = start.toISOString().split('T')[0];
    
    const end = new Date(start);
    end.setDate(end.getDate() + days);
    const endStr = end.toISOString().split('T')[0];

    setFormData({
      ...formData,
      startDate: startStr,
      endDate: endStr
    });
  };

  const calculatePricing = () => {
    if (!car || !formData.startDate || !formData.endDate) return { total: 0, subtotal: 0, discount: 0, discountName: null };
    
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Ensure at least 1 day is charged
    const days = diffDays > 0 ? diffDays : 1;
    const subtotal = days * car.daily_rate;
    let discount = 0;
    let discountName = null;

    if (settings) {
      if (days >= 30 && settings.monthly_discount_value > 0) {
        discountName = 'Monthly Discount';
        if (settings.monthly_discount_type === 'percentage') {
          discount = subtotal * (settings.monthly_discount_value / 100);
        } else {
          discount = settings.monthly_discount_value;
        }
      } else if (days >= 7 && settings.weekly_discount_value > 0) {
        discountName = 'Weekly Discount';
        if (settings.weekly_discount_type === 'percentage') {
          discount = subtotal * (settings.weekly_discount_value / 100);
        } else {
          discount = settings.weekly_discount_value;
        }
      }
    }

    // Ensure discount doesn't exceed subtotal
    discount = Math.min(discount, subtotal);
    const total = subtotal - discount;

    return { total, subtotal, discount, discountName, days };
  };

  const pricing = calculatePricing();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    if (formData.paymentMethod === 'bank_transfer' && !proofFile) {
      setError("Please upload a screenshot of your payment receipt.");
      setIsSubmitting(false);
      return;
    }

    try {
      let payment_proof_url = null;

      // 1. Upload Payment Proof if provided
      if (proofFile) {
        const fileExt = proofFile.name.split('.').pop();
        const fileName = `payment-${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('car-images')
          .upload(filePath, proofFile);

        if (uploadError) throw new Error(`Proof Upload Error: ${uploadError.message}`);

        const { data: { publicUrl } } = supabase.storage
          .from('car-images')
          .getPublicUrl(filePath);
          
        payment_proof_url = publicUrl;
      }

      // 2. Submit booking to API
      const payload = {
        ...formData,
        carId: car.id,
        totalPrice: pricing.total,
        paymentProofUrl: payment_proof_url
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to submit booking");

      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen pt-32 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (success) {
    return (
      <div className="min-h-screen pt-32 pb-20 flex items-center justify-center bg-gray-50 dark:bg-black">
        <div className="bg-card border border-border p-8 rounded-3xl shadow-xl max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Booking Request Sent!</h2>
          <p className="text-gray-500 mb-8">
            Thank you, {formData.name}. Your booking request for the {car?.brand} {car?.model} is currently <span className="font-bold text-orange-500">PENDING APPROVAL</span>. Our admin team will review and confirm it shortly.
          </p>
          <Link href="/cars" className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors block">
            Browse More Cars
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 bg-gray-50 dark:bg-black">
      <div className="max-w-5xl mx-auto px-6">
        <Link href={`/cars/${carId}`} className="inline-flex items-center gap-2 text-gray-500 hover:text-foreground font-semibold mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5" /> Back to Car Details
        </Link>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-600 p-4 rounded-xl mb-8 font-semibold">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit} className="bg-card border border-border rounded-3xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold mb-6 border-b border-border pb-4">Personal Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Full Name</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Email Address (Optional)</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="john@example.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Phone Number</label>
                  <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="+1 234 567 890" />
                </div>
              </div>

              <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
                <h2 className="text-2xl font-bold">Booking Dates</h2>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setQuickDates(7)} className="text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" /> 1 Week
                  </button>
                  <button type="button" onClick={() => setQuickDates(30)} className="text-xs font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 flex items-center gap-1">
                    <CalendarDays className="w-3 h-3" /> 1 Month
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Pickup Date</label>
                  <input required type="date" name="startDate" value={formData.startDate} onChange={handleChange} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Return Date</label>
                  <input required type="date" name="endDate" value={formData.endDate} onChange={handleChange} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              </div>

              <h2 className="text-2xl font-bold mb-6 border-b border-border pb-4">Payment Method</h2>
              
              <div className="space-y-6 mb-8">
                <div className="flex flex-col md:flex-row gap-4">
                  <label className={`flex-1 border rounded-xl p-4 cursor-pointer transition-all ${formData.paymentMethod === 'pay_on_pickup' ? 'border-primary bg-primary/5' : 'border-border hover:border-gray-400'}`}>
                    <input type="radio" name="paymentMethod" value="pay_on_pickup" checked={formData.paymentMethod === 'pay_on_pickup'} onChange={handleChange} className="hidden" />
                    <div className="font-bold text-lg mb-1">Pay on Pickup</div>
                    <div className="text-sm text-gray-500">Pay cash or card when you collect the vehicle.</div>
                  </label>

                  <label className={`flex-1 border rounded-xl p-4 cursor-pointer transition-all ${formData.paymentMethod === 'bank_transfer' ? 'border-primary bg-primary/5' : 'border-border hover:border-gray-400'}`}>
                    <input type="radio" name="paymentMethod" value="bank_transfer" checked={formData.paymentMethod === 'bank_transfer'} onChange={handleChange} className="hidden" />
                    <div className="font-bold text-lg mb-1">Bank Transfer</div>
                    <div className="text-sm text-gray-500">Transfer directly to our account and upload proof.</div>
                  </label>
                </div>

                {formData.paymentMethod === 'bank_transfer' && (
                  <div className="bg-gray-100 dark:bg-gray-900 rounded-xl p-6 border border-border">
                    <h3 className="font-bold mb-4">Our Bank Accounts</h3>
                    
                    {settings?.bank_accounts?.length > 0 ? (
                      <div className="space-y-3 mb-6">
                        {settings.bank_accounts.map((acc: any, i: number) => (
                          <div key={i} className="bg-white dark:bg-black p-4 rounded-xl border border-border flex items-start gap-4">
                            <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                              <Building2 className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="font-bold">{acc.bank_name}</div>
                              <div className="text-sm text-gray-600 dark:text-gray-400">Account Title: {acc.account_title}</div>
                              <div className="text-sm text-gray-600 dark:text-gray-400 font-mono mt-1">Acct #: {acc.account_number}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 mb-6 italic">No bank accounts configured by admin yet.</p>
                    )}
                    
                    <label className="text-sm font-semibold block mb-2">Upload Payment Screenshot</label>
                    {proofPreview ? (
                      <div className="relative w-48 h-64 rounded-xl overflow-hidden border border-border group">
                        <img src={proofPreview} alt="Proof" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => { setProofFile(null); setProofPreview(null); }} className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <X className="w-8 h-8 text-white" />
                        </button>
                      </div>
                    ) : (
                      <label className="w-full h-32 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all text-gray-500 bg-white dark:bg-black">
                        <Upload className="w-6 h-6" />
                        <span className="text-sm font-medium">Click to upload receipt</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                      </label>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border">
                <button type="submit" disabled={isSubmitting || !car} className="w-full bg-primary text-primary-foreground py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-70 shadow-lg shadow-primary/20">
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                  {isSubmitting ? "Processing..." : "Confirm Booking"}
                </button>
              </div>
            </form>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-3xl p-6 shadow-sm sticky top-24">
              <h3 className="font-bold text-lg mb-4 border-b border-border pb-4">Booking Summary</h3>
              
              {car && (
                <div className="mb-6 flex gap-4 items-center">
                  <div className="w-20 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden shrink-0 border border-border">
                    {car.image_url ? (
                      <img src={car.image_url.split(',')[0]} alt="Car" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No Img</div>
                    )}
                  </div>
                  <div>
                    <div className="font-bold">{car.brand} {car.model}</div>
                    <div className="text-sm text-gray-500">{car.year} • {car.category}</div>
                  </div>
                </div>
              )}

              <div className="space-y-3 text-sm mb-6 border-b border-border pb-6">
                <div className="flex justify-between">
                  <span className="text-gray-500">Daily Rate</span>
                  <span className="font-semibold">Rs.{car?.daily_rate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Days</span>
                  <span className="font-semibold">{pricing.days}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-semibold">Rs.{pricing.subtotal.toFixed(2)}</span>
                </div>
                {pricing.discount > 0 && (
                  <div className="flex justify-between text-green-600 bg-green-500/10 p-2 rounded-lg font-bold">
                    <span>{pricing.discountName}</span>
                    <span>- Rs.{pricing.discount.toFixed(2)}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-end mb-2">
                <span className="font-bold text-lg">Total</span>
                <div className="text-right">
                  {pricing.discount > 0 && (
                    <div className="text-gray-400 line-through text-sm">Rs.{pricing.subtotal.toFixed(2)}</div>
                  )}
                  <span className="font-bold text-3xl text-primary">Rs.{pricing.total.toFixed(2)}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 text-right">*Excludes security deposit</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 flex justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>}>
      <CheckoutForm />
    </Suspense>
  );
}
