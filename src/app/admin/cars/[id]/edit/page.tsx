"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Car, Loader2, ImagePlus, X, ChevronDown } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { compressToWebP } from "@/utils/image-utils";

export default function EditCarPage() {
  const router = useRouter();
  const params = useParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Image states (up to 3 images)
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>([]);

  const [formData, setFormData] = useState({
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
  });

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const id = params?.id;
        if (!id) return;
        const res = await fetch(`/api/cars/${id}`);
        if (!res.ok) throw new Error("Failed to fetch car");
        const data = await res.json();
        
        setFormData({
          brand: data.brand || "",
          model: data.model || "",
          year: data.year?.toString() || "",
          category: data.category || "",
          transmission: data.transmission || "",
          fuel_type: data.fuel_type || "",
          seats: data.seats?.toString() || "",
          color: data.color || "",
          daily_rate: data.daily_rate?.toString() || "",
          description: data.description || "",
          security_deposit: data.security_deposit?.toString() || "",
          extra_km_charge: data.extra_km_charge?.toString() || "",
          free_km_per_day: data.free_km_per_day?.toString() || "",
          engine_no: data.engine_no || "",
          chassis_no: data.chassis_no || "",
        });

        if (data.image_url) {
          setExistingImages(data.image_url.split(','));
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCar();
  }, [params]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const totalFiles = existingImages.length + imageFiles.length + selectedFiles.length;
      
      if (totalFiles > 3) {
        alert("You can only have up to 3 images total.");
        return;
      }

      const newFiles = [...imageFiles, ...selectedFiles];
      setImageFiles(newFiles);
      
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      setImagePreviews(newPreviews);
    }
  };

  const removeExistingImage = (indexToRemove: number) => {
    setExistingImages(existingImages.filter((_, index) => index !== indexToRemove));
  };

  const removeNewImage = (indexToRemove: number) => {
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
      const id = params?.id;
      let imageUrls: string[] = [...existingImages];

      // Upload new images to Supabase Storage
      if (imageFiles.length > 0) {
        for (const file of imageFiles) {
          const compressedFile = await compressToWebP(file);
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.webp`;
          const filePath = `${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('car-images')
            .upload(filePath, compressedFile);

          if (uploadError) {
            throw new Error(`Storage Upload Error: ${uploadError.message}.`);
          }

          const { data: { publicUrl } } = supabase.storage
            .from('car-images')
            .getPublicUrl(filePath);
            
          imageUrls.push(publicUrl);
        }
      }

      const payload = {
        brand: formData.brand,
        model: formData.model,
        year: parseInt(formData.year),
        category: formData.category,
        transmission: formData.transmission,
        fuel_type: formData.fuel_type,
        seats: parseInt(formData.seats),
        color: formData.color,
        daily_rate: parseFloat(formData.daily_rate),
        description: formData.description || null,
        security_deposit: formData.security_deposit ? parseFloat(formData.security_deposit) : 0,
        extra_km_charge: formData.extra_km_charge ? parseFloat(formData.extra_km_charge) : 0,
        free_km_per_day: formData.free_km_per_day ? parseInt(formData.free_km_per_day) : 0,
        engine_no: formData.engine_no || null,
        chassis_no: formData.chassis_no || null,
        image_url: imageUrls.length > 0 ? imageUrls.join(',') : null,
      };

      const response = await fetch(`/api/cars/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update car.");
      }

      router.push("/admin/cars");
      router.refresh(); 
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading car details...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/cars" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Vehicle</h1>
          <p className="text-gray-500">Update details for {formData.brand} {formData.model}</p>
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
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b border-border pb-2">Vehicle Images (Max 3)</h3>
            <div className="flex flex-wrap items-center gap-4">
              {existingImages.map((url, index) => (
                <div key={`existing-${index}`} className="relative w-40 h-28 rounded-xl overflow-hidden border border-border group shrink-0">
                  <img src={url} alt={`Existing ${index}`} className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-8 h-8 text-white" />
                  </button>
                </div>
              ))}
              {imagePreviews.map((preview, index) => (
                <div key={`new-${index}`} className="relative w-40 h-28 rounded-xl overflow-hidden border border-border group shrink-0">
                  <img src={preview} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-8 h-8 text-white" />
                  </button>
                </div>
              ))}
              
              {(existingImages.length + imageFiles.length) < 3 && (
                <label className="w-40 h-28 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary hover:bg-primary/5 transition-all text-gray-500 shrink-0">
                  <ImagePlus className="w-6 h-6" />
                  <span className="text-xs font-medium">Add Image</span>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
                </label>
              )}
            </div>
          </div>

          <div className="w-full h-px bg-border"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Brand</label>
              <input
                required
                type="text"
                name="brand"
                list="edit-brands-list"
                value={formData.brand}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              <datalist id="edit-brands-list">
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
                list="edit-colors-list"
                value={formData.color}
                onChange={handleChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              <datalist id="edit-colors-list">
                <option value="Black" />
                <option value="White" />
                <option value="Silver" />
                <option value="Grey" />
                <option value="Gun Metallic" />
              </datalist>
            </div>
          </div>

          <div className="w-full h-px bg-border"></div>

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

          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 dark:text-gray-300">Description</label>
            <textarea
              name="description"
              rows={4}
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
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
