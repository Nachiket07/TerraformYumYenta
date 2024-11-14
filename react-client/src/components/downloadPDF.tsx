// DownloadPDF.tsx
import React from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface DownloadPDFProps {
    pdfRef: React.RefObject<HTMLDivElement>;
}

const DownloadPDF: React.FC<DownloadPDFProps> = ({ pdfRef }) => {
    const handleDownload = async () => {
        const input = pdfRef.current;
        if (input) {
            const canvas = await html2canvas(input);
            const imgData = canvas.toDataURL("image/png");
            const pdf = new jsPDF("p", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgWidth = canvas.width;
            const imgHeight = canvas.height;
            const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
            pdf.addImage(imgData, "PNG", 0, 0, imgWidth * ratio, imgHeight * ratio);
            pdf.save("recipe.pdf");
        }
    };

    return (
        <button className="col-3 border-0 bg-transparent mx-auto" onClick={handleDownload}>
            <i className="bi bi-download d-none d-lg-flex" style={{ fontSize: '1.5rem' }}></i>
            <span className="d-lg-none text-nowrap">Download</span>
        </button>
    );
};

export default DownloadPDF;
