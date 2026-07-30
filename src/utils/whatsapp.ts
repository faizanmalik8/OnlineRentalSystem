import { toJpeg } from 'html-to-image';
import jsPDF from 'jspdf';

/**
 * Generates a PDF from an HTML element and initiates WhatsApp sharing.
 * 
 * @param elementId The ID of the HTML element to render
 * @param filename The desired name of the generated PDF
 * @param phoneNumber The default WhatsApp number to send to (optional)
 * @param message The pre-filled message
 */
export async function shareToWhatsApp(
  elementId: string, 
  filename: string, 
  phoneNumber: string = '', 
  message: string = 'Here is your document.'
) {
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error(`Element with id ${elementId} not found.`);
    }

    // 1. Generate Image using html-to-image which handles modern CSS better than html2canvas
    const imgDataUrl = await toJpeg(element, { quality: 1.0, pixelRatio: 2 });

    // 2. Create PDF
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (element.offsetHeight * pdfWidth) / element.offsetWidth;
    
    pdf.addImage(imgDataUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight);

    // 3. Convert to File object
    const pdfBlob = pdf.output('blob');
    const file = new File([pdfBlob], `${filename}.pdf`, { type: 'application/pdf' });

    // 4. Try native sharing (Mobile usually)
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: filename,
          text: message
        });
        return { success: true, method: 'native' };
      } catch (err) {
        console.log("Native sharing cancelled or failed:", err);
      }
    }

    // 5. Fallback for Desktop (Download + WhatsApp Web)
    // Download the file automatically
    pdf.save(`${filename}.pdf`);

    // Open WhatsApp Web
    // Strip non-numeric characters from phone number for the URL
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    const waUrl = cleanPhone 
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
      : `https://web.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    
    window.open(waUrl, '_blank');
    
    return { success: true, method: 'fallback' };

  } catch (error) {
    console.error("Error generating or sharing PDF:", error);
    throw error;
  }
}
