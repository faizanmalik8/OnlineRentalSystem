"use client";

import { useState, useEffect, useRef, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2, Camera, User, Car, Calculator, FileText, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function EditWalkInBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [availableCars, setAvailableCars] = useState<any[]>([]);

  // Camera state
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    issuedBy: "Admin",
    hirer: { nicNo: "", name: "", fatherName: "", address: "", mobileNo: "", photoUrl: "" },
    guarantor: { nicNo: "", name: "", fatherName: "" },
    vehicle: { carId: "", model: "", year: "", regNo: "", make: "", engineNo: "", chasisNo: "", color: "" },
    rate: { perDay: 0 as number | string, durationDays: "" as number | string, total: 0, amountPaid: 0 as number | string, balance: 0, remarks: "" },
    checkout: { dateOut: "", timeOut: "", kmsOut: "" }
  });

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await fetch("/api/cars");
        if (res.ok) {
          const data = await res.json();
          // Filter only available cars
          setAvailableCars(data.filter((car: any) => car.is_available));
        }
      } catch (err) {
        console.error("Failed to fetch cars", err);
      }
    };
    fetchCars();
  }, []);

  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await fetch(`/api/admin/walk-in-bookings/${resolvedParams.id}`);
        if (res.ok) {
          const data = await res.json();
          setFormData({
            issuedBy: data.issued_by || "Admin",
            hirer: { 
              nicNo: data.hirer?.nicNo || "", 
              name: data.hirer?.name || "", 
              fatherName: data.hirer?.fatherName || "", 
              address: data.hirer?.address || "", 
              mobileNo: data.hirer?.mobileNo || "", 
              photoUrl: data.hirer?.photoUrl || "" 
            },
            guarantor: { 
              nicNo: data.guarantor?.nicNo || "", 
              name: data.guarantor?.name || "", 
              fatherName: data.guarantor?.fatherName || "" 
            },
            vehicle: { 
              carId: data.vehicle?.carId || "", 
              model: data.vehicle?.model || "", 
              year: data.vehicle?.year || "", 
              regNo: data.vehicle?.regNo || "", 
              make: data.vehicle?.make || "", 
              engineNo: data.vehicle?.engineNo || "", 
              chasisNo: data.vehicle?.chasisNo || "", 
              color: data.vehicle?.color || "" 
            },
            rate: { 
              perDay: data.rate?.perDay || "", 
              durationDays: data.rate?.durationDays || "", 
              total: data.rate?.total || 0, 
              amountPaid: data.rate?.amountPaid || "", 
              balance: data.rate?.balance || 0, 
              remarks: data.rate?.remarks || "" 
            },
            checkout: { 
              dateOut: data.checkout?.dateOut || "", 
              timeOut: data.checkout?.timeOut || "", 
              kmsOut: data.checkout?.kmsOut || "" 
            }
          });
          if (data.hirer?.photoUrl) {
            setPhotoDataUrl(data.hirer.photoUrl);
          }
        }
      } catch (err) {
        console.error("Failed to fetch booking", err);
      }
    };
    fetchBooking();
  }, [resolvedParams.id]);

  useEffect(() => {
    if (isCameraOn && videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
    }
  }, [isCameraOn, cameraStream]);

  // Rate calculations
  useEffect(() => {
    const pDay = parseFloat(formData.rate.perDay as string) || 0;
    const dDays = parseFloat(formData.rate.durationDays as string) || 0;
    const aPaid = parseFloat(formData.rate.amountPaid as string) || 0;
    const total = pDay * dDays;
    const balance = total - aPaid;
    setFormData((prev: any) => ({
      ...prev,
      rate: { ...prev.rate, total, balance }
    }));
  }, [formData.rate.perDay, formData.rate.durationDays, formData.rate.amountPaid]);

  const handleCarSelect = (carId: string) => {
    const car = availableCars.find(c => c.id === carId);
    if (car) {
      setFormData((prev: any) => ({
        ...prev,
        vehicle: {
          carId: car.id,
          make: car.brand,
          model: car.model,
          year: car.year?.toString() || "",
          regNo: car.reg_no || "", // Assuming reg_no exists, or might be manually entered
          engineNo: car.engine_no || "",
          chasisNo: car.chassis_no || "",
          color: car.color || ""
        },
        rate: {
          ...prev.rate,
          perDay: car.daily_rate || 0
        }
      }));
    } else {
      setFormData((prev: any) => ({
        ...prev,
        vehicle: { carId: "", model: "", year: "", regNo: "", make: "", engineNo: "", chasisNo: "", color: "" }
      }));
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      setCameraStream(stream);
      setIsCameraOn(true);
    } catch (err) {
      console.error("Error accessing camera", err);
      alert("Could not access camera. Please allow permissions or use file upload fallback.");
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.8);
        setPhotoDataUrl(dataUrl);
        stopCamera();
      }
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraOn(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotoDataUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vehicle.carId) {
      setError("Please select a vehicle.");
      return;
    }
    
    setIsSubmitting(true);
    setError("");

    try {
      // 1. Send photo data directly to the API (backend will handle upload)
      let finalPhotoUrl = formData.hirer.photoUrl || "";
      let rawPhotoData = null;

      // If photoDataUrl is different from the original photoUrl, it's a new photo
      if (photoDataUrl && photoDataUrl !== formData.hirer.photoUrl) {
        rawPhotoData = photoDataUrl;
      }

      const payload = {
        ...formData,
        hirer: { ...formData.hirer, photoUrl: finalPhotoUrl },
        rawPhotoData: rawPhotoData
      };

      const response = await fetch(`/api/admin/walk-in-bookings/${resolvedParams.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update booking.");
      }

      router.push("/admin/walk-in-bookings");
      router.refresh(); 
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/walk-in-bookings" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Walk-in Booking</h1>
          <p className="text-gray-500">Update an existing in-person rental agreement</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-600 p-4 rounded-xl mb-8">
          <span className="font-bold">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Hirer & Guarantor */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hirer Details */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-lg font-semibold">Hirer Details</h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">NIC No.</label>
                  <input type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.hirer.nicNo} onChange={e => setFormData({ ...formData, hirer: { ...formData.hirer, nicNo: e.target.value }})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Full Name *</label>
                  <input required type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.hirer.name} onChange={e => setFormData({ ...formData, hirer: { ...formData.hirer, name: e.target.value }})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Father's Name</label>
                  <input type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.hirer.fatherName} onChange={e => setFormData({ ...formData, hirer: { ...formData.hirer, fatherName: e.target.value }})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Mobile No.</label>
                  <input type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.hirer.mobileNo} onChange={e => setFormData({ ...formData, hirer: { ...formData.hirer, mobileNo: e.target.value }})} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Address</label>
                  <input type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.hirer.address} onChange={e => setFormData({ ...formData, hirer: { ...formData.hirer, address: e.target.value }})} />
                </div>
              </div>
            </div>

            {/* Guarantor Details */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
                  <User className="w-4 h-4 text-gray-500" />
                </div>
                <h2 className="text-lg font-semibold">Guarantor Details (Optional)</h2>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">NIC No.</label>
                  <input type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.guarantor.nicNo} onChange={e => setFormData({ ...formData, guarantor: { ...formData.guarantor, nicNo: e.target.value }})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Full Name</label>
                  <input type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.guarantor.name} onChange={e => setFormData({ ...formData, guarantor: { ...formData.guarantor, name: e.target.value }})} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Father's Name</label>
                  <input type="text" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.guarantor.fatherName} onChange={e => setFormData({ ...formData, guarantor: { ...formData.guarantor, fatherName: e.target.value }})} />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Photo & Vehicle & Rate */}
          <div className="space-y-8">
            {/* Photo Capture */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-3">
                <Camera className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Hirer Photo</h2>
              </div>
              <div className="p-6 flex flex-col items-center gap-4">
                {photoDataUrl ? (
                  <div className="relative w-full aspect-square max-w-[200px] rounded-xl overflow-hidden border border-border">
                    <img src={photoDataUrl} alt="Captured" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setPhotoDataUrl(null)} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-md text-xs font-bold shadow-sm">Retake</button>
                  </div>
                ) : (
                  <div className="w-full">
                    {isCameraOn ? (
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-border bg-black">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                        <button type="button" onClick={capturePhoto} className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white text-black px-4 py-2 rounded-full font-bold shadow-md hover:bg-gray-200">Capture</button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-3">
                        <button type="button" onClick={startCamera} className="w-full bg-primary/10 text-primary px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/20">
                          <Camera className="w-5 h-5" /> Start Camera
                        </button>
                        <div className="text-center text-xs text-gray-500 font-medium my-1">OR</div>
                        <label className="w-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700">
                          <Upload className="w-5 h-5" /> Upload File
                          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileUpload} />
                        </label>
                      </div>
                    )}
                  </div>
                )}
                <canvas ref={canvasRef} className="hidden"></canvas>
              </div>
            </div>

            {/* Vehicle Selection */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-3">
                <Car className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Vehicle Details</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Select Available Car</label>
                  <select 
                    className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary"
                    value={formData.vehicle.carId}
                    onChange={(e) => handleCarSelect(e.target.value)}
                  >
                    <option value="">-- Select a car --</option>
                    {availableCars.map(c => (
                      <option key={c.id} value={c.id}>{c.brand} {c.model} ({c.reg_no || c.color})</option>
                    ))}
                  </select>
                </div>

                {formData.vehicle.carId && (
                  <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-border grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">Make</label>
                      <input type="text" className="w-full bg-white dark:bg-gray-800 border border-border rounded-lg px-3 py-1.5 text-sm" value={formData.vehicle.make} onChange={e => setFormData({ ...formData, vehicle: { ...formData.vehicle, make: e.target.value }})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">Model</label>
                      <input type="text" className="w-full bg-white dark:bg-gray-800 border border-border rounded-lg px-3 py-1.5 text-sm" value={formData.vehicle.model} onChange={e => setFormData({ ...formData, vehicle: { ...formData.vehicle, model: e.target.value }})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">Year</label>
                      <input type="text" className="w-full bg-white dark:bg-gray-800 border border-border rounded-lg px-3 py-1.5 text-sm" value={formData.vehicle.year} onChange={e => setFormData({ ...formData, vehicle: { ...formData.vehicle, year: e.target.value }})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">Reg No</label>
                      <input type="text" className="w-full bg-white dark:bg-gray-800 border border-border rounded-lg px-3 py-1.5 text-sm" value={formData.vehicle.regNo} onChange={e => setFormData({ ...formData, vehicle: { ...formData.vehicle, regNo: e.target.value }})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">Color</label>
                      <input type="text" className="w-full bg-white dark:bg-gray-800 border border-border rounded-lg px-3 py-1.5 text-sm" value={formData.vehicle.color} onChange={e => setFormData({ ...formData, vehicle: { ...formData.vehicle, color: e.target.value }})} />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <label className="text-xs font-semibold text-gray-500">Engine No</label>
                      <input type="text" className="w-full bg-white dark:bg-gray-800 border border-border rounded-lg px-3 py-1.5 text-sm" value={formData.vehicle.engineNo} onChange={e => setFormData({ ...formData, vehicle: { ...formData.vehicle, engineNo: e.target.value }})} />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <label className="text-xs font-semibold text-gray-500">Chassis No</label>
                      <input type="text" className="w-full bg-white dark:bg-gray-800 border border-border rounded-lg px-3 py-1.5 text-sm" value={formData.vehicle.chasisNo} onChange={e => setFormData({ ...formData, vehicle: { ...formData.vehicle, chasisNo: e.target.value }})} />
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Rates & Payment */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-3">
                <Calculator className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Rates & Payment</h2>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Rate / Day *</label>
                    <input type="number" onWheel={(e) => (e.target as HTMLInputElement).blur()} required min="0" className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.rate.perDay} onChange={e => setFormData({ ...formData, rate: { ...formData.rate, perDay: e.target.value }})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Days</label>
                    <input type="number" onWheel={(e) => (e.target as HTMLInputElement).blur()} className="w-full bg-background border border-border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary" value={formData.rate.durationDays} onChange={e => setFormData({ ...formData, rate: { ...formData.rate, durationDays: e.target.value }})} />
                  </div>
                </div>
                
                <div className="flex justify-between items-center py-2 border-y border-border font-bold text-lg">
                  <span>Total Rate:</span>
                  <span>Rs. {formData.rate.total}</span>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-green-600">Advance Paid</label>
                  <input type="number" onWheel={(e) => (e.target as HTMLInputElement).blur()} min="0" className="w-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900/50 rounded-xl px-4 py-2 focus:ring-2 focus:ring-green-500 text-green-700 dark:text-green-400 font-bold" value={formData.rate.amountPaid} onChange={e => setFormData({ ...formData, rate: { ...formData.rate, amountPaid: e.target.value }})} />
                </div>

                <div className="flex justify-between items-center pt-2 font-bold text-lg text-red-500">
                  <span>Balance Due:</span>
                  <span>Rs. {formData.rate.balance}</span>
                </div>
              </div>
            </div>

            {/* Checkout Data */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-3">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Checkout Details</h2>
              </div>
              <div className="p-6 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Date Out</label>
                  <input type="date" className="w-full bg-background border border-border rounded-xl px-4 py-2" value={formData.checkout.dateOut} onChange={e => setFormData({ ...formData, checkout: { ...formData.checkout, dateOut: e.target.value }})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Time Out</label>
                  <input type="time" className="w-full bg-background border border-border rounded-xl px-4 py-2" value={formData.checkout.timeOut} onChange={e => setFormData({ ...formData, checkout: { ...formData.checkout, timeOut: e.target.value }})} />
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-semibold">KMs Out</label>
                  <input type="text" placeholder="Current odometer reading" className="w-full bg-background border border-border rounded-xl px-4 py-2" value={formData.checkout.kmsOut} onChange={e => setFormData({ ...formData, checkout: { ...formData.checkout, kmsOut: e.target.value }})} />
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-border">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 disabled:opacity-70 text-lg"
          >
            {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </div>

      </form>
    </div>
  );
}
