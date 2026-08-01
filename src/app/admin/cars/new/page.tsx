"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Car, Loader2, ImagePlus, X, ChevronDown } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { compressToWebP } from "@/utils/image-utils";

export default function AddCarPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  // Image states (up to 3 images)
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const initialFormState = {
    brand: "",
    model: "",
    year: "",
    category: "",
    transmission: "",
    fuel_type: "",
    seats: "",
    color: "",
    daily_rate: "",
    description: "",
    security_deposit: "",
    extra_km_charge: "",
    free_km_per_day: "",
    engine_no: "",
    chassis_no: "",
  };

  const [formData, setFormData] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("newCarData");
      if (saved) return JSON.parse(saved);
    }
    return initialFormState;
  });

  // Save to session storage whenever formData changes
  useEffect(() => {
    sessionStorage.setItem("newCarData", JSON.stringify(formData));
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const totalFiles = imageFiles.length + selectedFiles.length;
      
      if (totalFiles > 3) {
        alert("You can only upload up to 3 images.");
        return;
      }

      const newFiles = [...imageFiles, ...selectedFiles];
      setImageFiles(newFiles);
      
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(newPreviews);
    }
  };

  const removeImage = (indexToRemove: number) => {
    const newFiles = imageFiles.filter((_, index) => index !== indexToRemove);
    const newPreviews = imagePreviews.filter((_, index) => index !== indexToRemove);
    setImageFiles(newFiles);
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      let imageUrls: string[] = [];

      // 1. Upload Images to Supabase Storage
      if (imageFiles.length > 0) {
        for (const file of imageFiles) {
          // Compress to WebP
          const compressedFile = await compressToWebP(file);
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.webp`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('car-images')
            .upload(filePath, compressedFile);

          if (uploadError) {
            throw new Error(`Storage Upload Error: ${uploadError.message}. Make sure the 'car-images' bucket exists and RLS allows inserts.`);
          }

          const { data: { publicUrl } } = supabase.storage
            .from('car-images')
            .getPublicUrl(filePath);
            
          imageUrls.push(publicUrl);
        }
      }

      // 2. Send data to API route
      const payload = {
        brand: formData.brand,
        model: formData.model,
        year: formData.year ? parseInt(formData.year) : null,
        category: formData.category || null,
        transmission: formData.transmission || null,
        fuel_type: formData.fuel_type || null,
        seats: formData.seats ? parseInt(formData.seats) : null,
        color: formData.color || null,
        daily_rate: parseFloat(formData.daily_rate),
        description: formData.description || null,
        security_deposit: formData.security_deposit ? parseFloat(formData.security_deposit) : 0,
        extra_km_charge: formData.extra_km_charge ? parseFloat(formData.extra_km_charge) : 0,
        free_km_per_day: formData.free_km_per_day ? parseInt(formData.free_km_per_day) : 0,
        engine_no: formData.engine_no || null,
        chassis_no: formData.chassis_no || null,
        image_url: imageUrls.length > 0 ? imageUrls.join(',') : null,
      };

      const response = await fetch("/api/admin/cars", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to add car database record.");
      }

      // Success
      sessionStorage.removeItem("newCarData");
      router.push("/admin/cars");
      router.refresh(); 
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/cars" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add New Vehicle</h1>
          <p className="text-gray-500">Register a new car to your rental fleet</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-600 p-4 rounded-xl mb-8 flex flex-col gap-1">
          <div className="font-bold flex items-center gap-2">Error</div> 
          <span className="text-sm">{error}</span>
        </div>
      )}

      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-border bg-gray-50/50 dark:bg-gray-900/50 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
            <Car className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-xl font-semibold">Vehicle Details</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
          
          {/* Image Upload Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b border-border pb-2">Vehicle Images (Max 3)</h3>
            <div className="flex flex-wrap items-center gap-4">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative w-40 h-28 rounded-xl overflow-hidden border border-border group shrink-0">
                  <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-8 h-8 text-white" />
                  </button>
                </div>
              ))}
              
              {imageFiles.length < 3 && (
                <label className="w-40 h-28 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all text-gray-500 shrink-0">
                  <ImagePlus className="w-6 h-6" />
                  <span className="text-xs font-medium">Add Image</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
                </label>
              )}
            </div>
            <div className="text-sm text-gray-500">
              Upload up to 3 high-quality images. Landscape orientation works best. Must be under 5MB each.
            </div>
          </div>

          <div className="w-full h-px bg-border"></div>

          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Brand</label>
              <input
                required
                type="text"
                name="brand"
                list="brands-list"
                placeholder="e.g. Toyota"
                value={formData.brand}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              <datalist id="brands-list">
                <option value="Toyota" />
                <option value="Honda" />
                <option value="Suzuki" />
              </datalist>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Model</label>
              <input
                required
                type="text"
                name="model"
                placeholder="e.g. Camry"
                value={formData.model}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Category</label>
              <div className="relative">
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none cursor-pointer"
                >
                  <option value="">Select Category</option>
                  <option value="Economy">Economy</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Luxury">Luxury</option>
                </select>
                <ChevronDown className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Year</label>
              <input
                type="number"
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                name="year"
                placeholder="2024"
                value={formData.year}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Color</label>
              <input
                type="text"
                name="color"
                list="colors-list"
                placeholder="e.g. Midnight Black"
                value={formData.color}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              <datalist id="colors-list">
                <option value="Black" />
                <option value="White" />
                <option value="Silver" />
                <option value="Grey" />
                <option value="Gun Metallic" />
              </datalist>
            </div>
          </div>

          <div className="w-full h-px bg-border"></div>

          {/* Pricing and Specs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Daily Rate (Rs.)</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-400 font-bold">Rs.</span>
                <input
                  required
                  type="number"
                  onWheel={(e) => (e.target as HTMLInputElement).blur()}
                  step="0.01"
                  name="daily_rate"
                  placeholder="5000.00"
                  value={formData.daily_rate}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Security Deposit (Rs.)</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-400 font-bold">Rs.</span>
                <input
                  type="number"
                  onWheel={(e) => (e.target as HTMLInputElement).blur()}
                  step="0.01"
                  name="security_deposit"
                  placeholder="25000.00"
                  value={formData.security_deposit}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Transmission</label>
              <div className="relative">
                <select
                  name="transmission"
                  value={formData.transmission}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none cursor-pointer"
                >
                  <option value="">Select Transmission</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
                <ChevronDown className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Fuel Type</label>
              <div className="relative">
                <select
                  name="fuel_type"
                  value={formData.fuel_type}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-4 pr-10 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all appearance-none cursor-pointer"
                >
                  <option value="">Select Fuel Type</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Electric">Electric</option>
                </select>
                <ChevronDown className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Seats</label>
              <input
                type="number"
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                name="seats"
                min="2"
                max="9"
                value={formData.seats}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Free Mileage Per Day (km)</label>
              <input
                type="number"
                onWheel={(e) => (e.target as HTMLInputElement).blur()}
                name="free_km_per_day"
                placeholder="200"
                value={formData.free_km_per_day}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Extra KM Charge (Rs./km)</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-gray-400 font-bold">Rs.</span>
                <input
                  type="number"
                  onWheel={(e) => (e.target as HTMLInputElement).blur()}
                  step="0.01"
                  name="extra_km_charge"
                  placeholder="20.00"
                  value={formData.extra_km_charge}
                  onChange={handleChange}
                  className="w-full bg-background border border-border rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Engine No</label>
              <input
                type="text"
                name="engine_no"
                placeholder="e.g. 1NZ-FE-..."
                value={formData.engine_no}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Chassis No</label>
              <input
                type="text"
                name="chassis_no"
                placeholder="e.g. NZE121-..."
                value={formData.chassis_no}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="w-full h-px bg-border"></div>

          {/* Description */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Description</label>
            <textarea
              name="description"
              rows={4}
              placeholder="Describe the car's features, condition, and any specific rental requirements..."
              value={formData.description}
              onChange={handleChange}
              className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
            ></textarea>
          </div>

          <div className="pt-6 flex gap-4 justify-end">
            <Link 
              href="/admin/cars"
              className="px-6 py-3 rounded-xl font-bold border border-border hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground flex items-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              {isSubmitting ? "Saving..." : "Save Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
