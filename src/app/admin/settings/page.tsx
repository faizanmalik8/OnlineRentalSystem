"use client";

import { useState, useEffect } from "react";
import { Save, Building2, Bell, Shield, CreditCard, Plus, Trash2, Loader2, Printer } from "lucide-react";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  // Settings State
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [discounts, setDiscounts] = useState({
    weekly_discount_type: 'percentage',
    weekly_discount_value: 0,
    monthly_discount_type: 'percentage',
    monthly_discount_value: 0,
  });
  const [printSettings, setPrintSettings] = useState({
    company_name: "RentSys Official",
    tagline: "Your trusted car rental partner",
    company_address: "123 Rental Ave, Auto City, AC 12345",
    phone1: "",
    phone2: "",
    phone3: "",
    terms_english: "1. The hirer is responsible for any damage to the vehicle during the rental period. 2. The vehicle must be returned with the same fuel level as when rented.",
    terms_urdu: "١. کرایہ دار کرایہ کے دوران گاڑی کو پہنچنے والے کسی بھی نقصان کا ذمہ دار ہے۔ ٢. گاڑی کو اسی ایندھن کی سطح کے ساتھ واپس کیا جانا چاہیے جیسا کہ کرائے پر لیا گیا تھا۔",
    whatsapp_number: "+12345678900",
    admin_name: ""
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.bank_accounts) setBankAccounts(data.bank_accounts);
          if (data.weekly_discount_type) {
            setDiscounts({
              weekly_discount_type: data.weekly_discount_type || 'percentage',
              weekly_discount_value: data.weekly_discount_value || 0,
              monthly_discount_type: data.monthly_discount_type || 'percentage',
              monthly_discount_value: data.monthly_discount_value || 0,
            });
          }
          if (data.company_name) {
            const phones = data.contact_numbers ? data.contact_numbers.split(',').map((s: string) => s.trim()) : [];
            setPrintSettings({
              company_name: data.company_name,
              tagline: data.tagline || "",
              company_address: data.company_address || "",
              phone1: phones[0] || "",
              phone2: phones[1] || "",
              phone3: phones[2] || "",
              terms_english: data.terms_english || "",
              terms_urdu: data.terms_urdu || "",
              whatsapp_number: data.whatsapp_number || "",
              admin_name: data.admin_name || "",
            });
          }
        }
      } catch (e) {
        console.error("Failed to load settings", e);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const contact_numbers = [printSettings.phone1, printSettings.phone2, printSettings.phone3]
        .filter(Boolean)
        .join(', ');
        
      const { phone1, phone2, phone3, ...restPrintSettings } = printSettings;
      
      const payload = {
        bank_accounts: bankAccounts,
        ...discounts,
        ...restPrintSettings,
        contact_numbers
      };

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      if (!res.ok) throw new Error("Failed to save settings");
      alert("Settings saved successfully!");
    } catch (error) {
      alert("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const addBankAccount = () => {
    setBankAccounts([...bankAccounts, { bank_name: "", account_title: "", account_number: "" }]);
  };

  const removeBankAccount = (index: number) => {
    const newAccounts = [...bankAccounts];
    newAccounts.splice(index, 1);
    setBankAccounts(newAccounts);
  };

  const updateBankAccount = (index: number, field: string, value: string) => {
    const newAccounts = [...bankAccounts];
    newAccounts[index][field] = value;
    setBankAccounts(newAccounts);
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-500">Manage your platform configuration and business details.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 space-y-2">
          <button 
            onClick={() => setActiveTab('general')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl font-bold text-left transition-colors ${activeTab === 'general' ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-background'}`}
          >
            <Building2 className="w-5 h-5" /> General & Agreement
          </button>
          <button 
            onClick={() => setActiveTab('payments')}
            className={`w-full flex items-center gap-3 p-3 rounded-xl font-bold text-left transition-colors ${activeTab === 'payments' ? 'bg-primary/10 text-primary' : 'text-gray-500 hover:bg-background'}`}
          >
            <CreditCard className="w-5 h-5" /> Payments & Discounts
          </button>
          <button className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-500 hover:bg-background font-semibold text-left">
            <Bell className="w-5 h-5" /> Notifications
          </button>
          <button className="w-full flex items-center gap-3 p-3 rounded-xl text-gray-500 hover:bg-background font-semibold text-left">
            <Shield className="w-5 h-5" /> Security
          </button>
        </div>

        <div className="md:col-span-3">
          <form onSubmit={handleSave} className="bg-card border border-border rounded-2xl p-8 shadow-sm">
            
            {activeTab === 'general' && (
              <>
                <h2 className="text-xl font-bold mb-6">Company & Agreement Details</h2>
                <div className="space-y-6">
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Company Name (Site & Print)</label>
                      <input type="text" required value={printSettings.company_name} onChange={e => setPrintSettings({...printSettings, company_name: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Tagline (For Agreement)</label>
                      <input type="text" value={printSettings.tagline} onChange={e => setPrintSettings({...printSettings, tagline: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-sm font-semibold">Admin Name (Issued By)</label>
                      <input type="text" placeholder="e.g. John Smith" value={printSettings.admin_name} onChange={e => setPrintSettings({...printSettings, admin_name: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold">Business Address (Site & Print)</label>
                    <input type="text" required value={printSettings.company_address} onChange={e => setPrintSettings({...printSettings, company_address: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>

                  {/* Phone numbers section */}
                  <div className="pt-4 border-t border-border">
                    <h3 className="font-semibold mb-4 text-gray-700 dark:text-gray-300">Contact Numbers</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500">Phone 1</label>
                        <input type="text" placeholder="+1 234..." value={printSettings.phone1} onChange={e => setPrintSettings({...printSettings, phone1: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500">Phone 2 (Optional)</label>
                        <input type="text" placeholder="+1 567..." value={printSettings.phone2} onChange={e => setPrintSettings({...printSettings, phone2: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500">Phone 3 (Optional)</label>
                        <input type="text" placeholder="+1 890..." value={printSettings.phone3} onChange={e => setPrintSettings({...printSettings, phone3: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-border">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Support Email (Site)</label>
                      <input type="email" defaultValue="support@rentsys.com" className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">WhatsApp Number (For Sharing)</label>
                      <input type="text" value={printSettings.whatsapp_number} onChange={e => setPrintSettings({...printSettings, whatsapp_number: e.target.value})} placeholder="+12345678900" className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border space-y-4">
                    <h3 className="font-semibold text-gray-700 dark:text-gray-300">Agreement Terms & Conditions</h3>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Terms (English)</label>
                      <textarea rows={4} value={printSettings.terms_english} onChange={e => setPrintSettings({...printSettings, terms_english: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary resize-none"></textarea>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Terms (Urdu)</label>
                      <textarea rows={4} value={printSettings.terms_urdu} onChange={e => setPrintSettings({...printSettings, terms_urdu: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary resize-none text-right font-urdu"></textarea>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 pt-6 border-t border-border">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Currency</label>
                      <select className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary">
                        <option>PKR (Rs.)</option>
                        <option>USD ($)</option>
                        <option>EUR (€)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Timezone</label>
                      <select className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary">
                        <option>Asia/Karachi</option>
                        <option>UTC</option>
                        <option>America/New_York</option>
                      </select>
                    </div>
                  </div>

                </div>
              </>
            )}

            {activeTab === 'payments' && (
              <div className="space-y-10">
                
                {/* Bank Accounts */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h2 className="text-xl font-bold">Bank Accounts</h2>
                      <p className="text-sm text-gray-500">Users will see these accounts when choosing Bank Transfer.</p>
                    </div>
                    <button type="button" onClick={addBankAccount} className="bg-primary/10 text-primary px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-primary/20">
                      <Plus className="w-4 h-4" /> Add Account
                    </button>
                  </div>

                  {bankAccounts.length === 0 ? (
                    <div className="text-center p-8 border border-dashed border-border rounded-xl text-gray-500">
                      No bank accounts added yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bankAccounts.map((account, index) => (
                        <div key={index} className="flex gap-4 items-start bg-background p-4 rounded-xl border border-border relative">
                          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Bank Name</label>
                              <input type="text" required placeholder="e.g. Meezan Bank" value={account.bank_name} onChange={(e) => updateBankAccount(index, 'bank_name', e.target.value)} className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary font-medium" />
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Account Title</label>
                              <input type="text" required placeholder="e.g. John Doe" value={account.account_title} onChange={(e) => updateBankAccount(index, 'account_title', e.target.value)} className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary font-medium" />
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1 block">Account Number</label>
                              <input type="text" required placeholder="IBAN or Account #" value={account.account_number} onChange={(e) => updateBankAccount(index, 'account_number', e.target.value)} className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-primary font-medium" />
                            </div>
                          </div>
                          <button type="button" onClick={() => removeBankAccount(index)} className="text-gray-400 hover:text-red-500 p-2 rounded-lg hover:bg-red-500/10">
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Discounts */}
                <div className="pt-8 border-t border-border">
                  <h2 className="text-xl font-bold mb-2">Long-term Discounts</h2>
                  <p className="text-sm text-gray-500 mb-6">Automatically apply discounts when users book for a week or more.</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    <div className="space-y-4">
                      <h3 className="font-bold text-primary">Weekly Booking Discount</h3>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-gray-500 block mb-2">Type</label>
                          <select value={discounts.weekly_discount_type} onChange={(e) => setDiscounts({...discounts, weekly_discount_type: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="percentage">Percentage (%)</option>
                            <option value="fixed">Fixed Amount (Rs.)</option>
                          </select>
                        </div>
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-gray-500 block mb-2">Value</label>
                          <input type="number" min="0" value={discounts.weekly_discount_value} onChange={(e) => setDiscounts({...discounts, weekly_discount_value: parseFloat(e.target.value) || 0})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="0" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-bold text-primary">Monthly Booking Discount</h3>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-gray-500 block mb-2">Type</label>
                          <select value={discounts.monthly_discount_type} onChange={(e) => setDiscounts({...discounts, monthly_discount_type: e.target.value})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="percentage">Percentage (%)</option>
                            <option value="fixed">Fixed Amount (Rs.)</option>
                          </select>
                        </div>
                        <div className="flex-1">
                          <label className="text-xs font-semibold text-gray-500 block mb-2">Value</label>
                          <input type="number" min="0" value={discounts.monthly_discount_value} onChange={(e) => setDiscounts({...discounts, monthly_discount_value: parseFloat(e.target.value) || 0})} className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" placeholder="0" />
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

              </div>
            )}

            <div className="mt-8 pt-6 border-t border-border flex justify-end">
              <button disabled={saving} type="submit" className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 disabled:opacity-70">
                {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
