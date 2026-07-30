"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Printer, MessageCircle, Loader2 } from "lucide-react";
import { shareToWhatsApp } from "@/utils/whatsapp";

export default function PrintBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [booking, setBooking] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);
  
  // Unwrap params using React.use
  const resolvedParams = use(params);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingRes, settingsRes] = await Promise.all([
          fetch(`/api/admin/walk-in-bookings/${resolvedParams.id}`),
          fetch(`/api/admin/settings`)
        ]);

        if (bookingRes.ok) setBooking(await bookingRes.json());
        if (settingsRes.ok) setSettings(await settingsRes.json());
      } catch (err) {
        console.error("Failed to fetch data for print", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [resolvedParams.id]);

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = async () => {
    setSharing(true);
    try {
      const message = `Your booking agreement from ${settings?.company_name || 'RentSys'} – Rental No ${booking.rental_no}`;
      const defaultNumber = settings?.whatsapp_number || booking.hirer?.mobileNo || '';
      await shareToWhatsApp('print-document', `Booking_${booking.rental_no}`, defaultNumber, message);
    } catch (err) {
      console.error(err);
      alert("Failed to share on WhatsApp.");
    } finally {
      setSharing(false);
    }
  };

  if (loading) {
    return <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  if (!booking) {
    return <div className="p-12 text-center text-red-500 font-bold">Booking not found.</div>;
  }

  return (
    <div className="bg-gray-100 dark:bg-black min-h-screen pb-12 print:bg-white print:p-0">
      
      {/* Controls - Hidden during print */}
      <div className="max-w-4xl mx-auto p-4 mb-4 flex items-center justify-between bg-white dark:bg-gray-900 rounded-xl shadow-sm print:hidden">
        <Link href={`/admin/walk-in-bookings`} className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors font-semibold">
          <ArrowLeft className="w-5 h-5" /> Back to List
        </Link>
        <div className="flex gap-4">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 px-6 py-2 rounded-lg font-bold transition-colors"
          >
            <Printer className="w-5 h-5" /> Print
          </button>
          <button 
            onClick={handleWhatsAppShare}
            disabled={sharing}
            className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-bold transition-colors disabled:opacity-70"
          >
            {sharing ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageCircle className="w-5 h-5" />}
            {sharing ? "Generating..." : "WhatsApp"}
          </button>
        </div>
      </div>

      {/* A4 Printable Document */}
      <div 
        id="print-document" 
        className="max-w-[210mm] mx-auto bg-white text-black p-8 shadow-md print:shadow-none print:max-w-none print:m-0 print:p-0 flex flex-col"
        style={{ minHeight: '297mm', color: '#000' }}
      >
        
        {/* Header */}
        <div className="text-center border-b-2 border-black pb-4 mb-6">
          <h1 className="text-4xl font-black uppercase tracking-tight">{settings?.company_name || 'RENTSYS OFFICIAL'}</h1>
          <p className="text-lg italic font-semibold">{settings?.tagline || 'Your trusted car rental partner'}</p>
          <p className="text-sm mt-2">{settings?.company_address || '123 Rental Ave, Auto City'}</p>
          <p className="text-sm font-bold mt-1">Contact: {settings?.contact_numbers || '+1 234 567 8900'}</p>
        </div>

        {/* Meta Row */}
        <div className="flex justify-between items-center bg-gray-100 p-3 font-bold border border-black mb-6">
          <div>RENTAL NO: <span className="text-red-600 ml-2">{booking.rental_no}</span></div>
          <div>DATE: <span className="font-medium ml-2">{new Date(booking.rental_date_time).toLocaleDateString()}</span></div>
          <div>ISSUED BY: <span className="font-medium ml-2">{settings?.admin_name || booking.issued_by}</span></div>
        </div>

        {/* Hirer Details */}
        <div className="border border-black mb-6 relative">
          <div className="bg-gray-200 p-2 font-bold border-b border-black text-center uppercase tracking-wider">Details of Hirer / Driver</div>
          <div className="p-4 flex gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex border-b border-gray-300 pb-1">
                <span className="w-32 font-bold">Name:</span> <span className="uppercase">{booking.hirer?.name}</span>
              </div>
              <div className="flex border-b border-gray-300 pb-1">
                <span className="w-32 font-bold">Father's Name:</span> <span className="uppercase">{booking.hirer?.fatherName}</span>
              </div>
              <div className="flex border-b border-gray-300 pb-1">
                <span className="w-32 font-bold">CNIC/Passport:</span> <span>{booking.hirer?.nicNo}</span>
              </div>
              <div className="flex border-b border-gray-300 pb-1">
                <span className="w-32 font-bold">Mobile No:</span> <span>{booking.hirer?.mobileNo}</span>
              </div>
              <div className="flex">
                <span className="w-32 font-bold">Address:</span> <span>{booking.hirer?.address}</span>
              </div>
            </div>
            {booking.hirer?.photoUrl && (
              <div className="w-32 h-32 border border-black p-1 shrink-0 bg-gray-50">
                <img src={booking.hirer.photoUrl} alt="Hirer" className="w-full h-full object-cover grayscale" />
              </div>
            )}
          </div>
        </div>

        {/* Guarantor Details */}
        <div className="border border-black mb-6">
          <div className="bg-gray-200 p-2 font-bold border-b border-black text-center uppercase tracking-wider">Details of Grantor</div>
          <div className="p-4 grid grid-cols-2 gap-4">
            <div className="flex border-b border-gray-300 pb-1 h-8">
              <span className="w-24 font-bold">Name:</span> <span className="uppercase">{booking.guarantor?.name || ''}</span>
            </div>
            <div className="flex border-b border-gray-300 pb-1 h-8">
              <span className="w-24 font-bold">Father:</span> <span className="uppercase">{booking.guarantor?.fatherName || ''}</span>
            </div>
            <div className="flex border-b border-gray-300 pb-1 col-span-2 h-8">
              <span className="w-24 font-bold">CNIC:</span> <span>{booking.guarantor?.nicNo || ''}</span>
            </div>
          </div>
        </div>

        {/* Vehicle & Rates Side by Side */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="border border-black flex flex-col">
            <div className="bg-gray-200 p-2 font-bold border-b border-black text-center uppercase tracking-wider">Vehicle Details</div>
            <div className="p-4 space-y-3 flex-1">
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Make/Model:</span> <span className="uppercase">{booking.vehicle?.make} {booking.vehicle?.model}</span>
              </div>
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Registration:</span> <span className="uppercase">{booking.vehicle?.regNo}</span>
              </div>
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Model Year:</span> <span>{booking.vehicle?.year}</span>
              </div>
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Color:</span> <span>{booking.vehicle?.color}</span>
              </div>
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Engine No:</span> <span>{booking.vehicle?.engineNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold">Chassis No:</span> <span>{booking.vehicle?.chasisNo}</span>
              </div>
            </div>
          </div>

          <div className="border border-black flex flex-col">
            <div className="bg-gray-200 p-2 font-bold border-b border-black text-center uppercase tracking-wider">Rates Details</div>
            <div className="p-4 space-y-3 flex-1">
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Rate Per Day:</span> <span>Rs. {booking.rate?.perDay}</span>
              </div>
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Total Days:</span> <span>{booking.rate?.durationDays}</span>
              </div>
              <div className="flex justify-between border-b border-gray-300 pb-1 font-bold text-lg">
                <span>Total Amount:</span> <span>Rs. {booking.rate?.total}</span>
              </div>
              <div className="flex justify-between border-b border-gray-300 pb-1">
                <span className="font-bold">Advance Paid:</span> <span>Rs. {booking.rate?.amountPaid}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-red-600">
                <span>Balance Due:</span> <span>Rs. {booking.rate?.balance}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Check In / Out */}
        <div className="border border-black mb-8">
          <table className="w-full text-center">
            <thead>
              <tr className="bg-gray-200 border-b border-black">
                <th className="p-2 border-r border-black font-bold uppercase w-1/4">Status</th>
                <th className="p-2 border-r border-black font-bold uppercase w-1/4">Date</th>
                <th className="p-2 border-r border-black font-bold uppercase w-1/4">Time</th>
                <th className="p-2 font-bold uppercase w-1/4">KMs Reading</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-black">
                <td className="p-2 border-r border-black font-bold bg-gray-50">OUT</td>
                <td className="p-2 border-r border-black">{booking.checkout?.dateOut}</td>
                <td className="p-2 border-r border-black">{booking.checkout?.timeOut}</td>
                <td className="p-2">{booking.checkout?.kmsOut || '0'}</td>
              </tr>
              <tr>
                <td className="p-2 border-r border-black font-bold bg-gray-50">IN</td>
                <td className="p-2 border-r border-black">{booking.checkin?.dateIn || '-'}</td>
                <td className="p-2 border-r border-black">{booking.checkin?.timeIn || '-'}</td>
                <td className="p-2">{booking.checkin?.kmsDriven || '-'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Terms and Conditions */}
        <div className="mb-4" style={{ minHeight: '99mm' }}>
          <div className="font-bold border-b-2 border-black mb-2 uppercase text-center text-sm">Terms & Conditions / Owner's Liability</div>
          <div className="grid grid-cols-2 gap-8 text-xs leading-relaxed text-justify">
            <div>
              {settings?.terms_english ? settings.terms_english.split('\n').map((para: string, i: number) => (
                <p key={i} className="mb-2">{para}</p>
              )) : (
                <p>Default terms not configured.</p>
              )}
            </div>
            <div dir="rtl" className="font-urdu">
              {settings?.terms_urdu ? settings.terms_urdu.split('\n').map((para: string, i: number) => (
                <p key={i} className="mb-2">{para}</p>
              )) : (
                <p>ڈیفالٹ شرائط کنفیگر نہیں کی گئیں۔</p>
              )}
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="mt-auto pt-8 flex justify-between px-8 text-sm font-bold uppercase border-t border-dashed border-gray-400 break-inside-avoid">
          <div className="text-center w-40 border-t border-black pt-2">Lessor Signature</div>
          <div className="text-center w-40 border-t border-black pt-2">Lessor Thumb</div>
          <div className="text-center w-40 border-t border-black pt-2">Hirer Signature</div>
          <div className="text-center w-40 border-t border-black pt-2">Hirer Thumb</div>
        </div>

      </div>
    </div>
  );
}
