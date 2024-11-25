<<<<<<< HEAD
import React, { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "bootstrap-icons/font/bootstrap-icons.css";
import { useState } from "react";

const DownloadPDF = (pdfRef) => {
    // const input = pdfRef.current;
    // Mouse hover for download
    const [showLabel, setShowLabel] = useState(false);
    const hoverStyle = {
        position: "absolute",
        // bottom: "-40px",
        // left: "50%",
        // transform: "translateX(-50%)",
        backgroundColor: "#4F5C56",
        color: "white",
        padding: "5px 10px",
        borderRadius: "4px",
        whiteSpace: "nowrap",
        zIndex: 1,
    };
    const toDownload = async ({pdfRef}) => {
        const input = pdfRef.current;
    if (input) {
        html2canvas(input).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");
        const pdf = new jsPDF("p", "mm", "a4", true);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const imgX = (pdfWidth - imgWidth * ratio) / 2;
        const imgY = 30;
        pdf.addImage(imgData,"PNG",imgX,imgY,imgWidth * ratio,imgHeight * ratio);
        pdf.save("recipe.pdf");
    });
    } else {
        null;
    }};

return (
    <>
    <button className="col-3 border-0 bg-transparent mx-auto" onClick={() => toDownload(pdfRef)} 
            onMouseEnter={() => setShowLabel(true)} onMouseLeave={() => setShowLabel(false)}>
        <i className="bi bi-download d-none d-lg-flex" style={{ fontSize: '1.5rem' }}></i><span className="d-lg-none text-nowrap">Download</span>
    </button>
    {showLabel && (<div style={hoverStyle}>Download</div>)}
    </>
);
    };

export default DownloadPDF;
=======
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
>>>>>>> remotes/origin/release/Iteration-2
