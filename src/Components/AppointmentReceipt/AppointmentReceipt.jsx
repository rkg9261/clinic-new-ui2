import React, { useRef, useEffect } from "react";
import html2pdf from "html2pdf.js";
import JsBarcode from "jsbarcode";
import {
    FaDownload,
    FaShareAlt,
    FaTimes
} from "react-icons/fa";
import "./AppointmentReceipt.css";

import clinicLogo from "../../assets/krishna-logo.png";

const AppointmentReceipt = ({
    appointment,
    payment,
    onClose
}) => {
    const receiptRef = useRef(null);
    const barcodeRef = useRef(null);

    useEffect(() => {
        if (barcodeRef.current && appointment?.appointmentId) {
            JsBarcode(
                barcodeRef.current,
                String(appointment.appointmentId),
                {
                    format: "CODE128",
                    width: 2,
                    height: 45,
                    displayValue: false,
                    margin: 0
                }
            );
        }
    }, [appointment?.appointmentId]);

    const formatDate = (date) => {
        if (!date) return "";

        const dateOnly = String(date).split("T")[0];
        const [year, month, day] = dateOnly.split("-");

        return `${day}-${month}-${year}`;
    };

    const formatTime = (time) => {
        if (!time) return "";

        const [hour, minute] = time.split(":");
        const h = Number(hour);
        const suffix = h >= 12 ? "PM" : "AM";

        return `${String(h % 12 || 12).padStart(2, "0")}:${minute} ${suffix}`;
    };

    const downloadPDF = async () => {
        const options = {
            margin: 5,
            filename: `Appointment-${appointment.appointmentId}.pdf`,
            image: {
                type: "jpeg",
                quality: 0.98
            },
            html2canvas: {
                scale: 2,
                useCORS: true
            },
            jsPDF: {
                unit: "mm",
                format: "a4",
                orientation: "portrait"
            }
        };

        await html2pdf()
            .set(options)
            .from(receiptRef.current)
            .save();
    };

    const shareReceipt = async () => {
        try {
            const blob = await html2pdf()
                .set({
                    margin: 5,
                    html2canvas: { scale: 2, useCORS: true },
                    jsPDF: {
                        unit: "mm",
                        format: "a4",
                        orientation: "portrait"
                    }
                })
                .from(receiptRef.current)
                .outputPdf("blob");

            const file = new File(
                [blob],
                `Appointment-${appointment.appointmentId}.pdf`,
                { type: "application/pdf" }
            );

            if (
                navigator.share &&
                navigator.canShare?.({ files: [file] })
            ) {
                await navigator.share({
                    title: "Krishna Physio Appointment Receipt",
                    text: "My appointment has been confirmed.",
                    files: [file]
                });
            } else {
                await downloadPDF();
                alert("Receipt downloaded. You can now share it.");
            }
        } catch (error) {
            console.error("Receipt sharing error:", error);
        }
    };

    return (
        <div className="receipt-modal-overlay">

            <div className="receipt-modal">

                {/* POPUP HEADER */}

                <div className="receipt-modal-header">
                    <h3>Appointment Confirmation</h3>

                    <button
                        type="button"
                        className="receipt-close-btn"
                        onClick={onClose}
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* RECEIPT PREVIEW */}

                <div className="receipt-preview-area">

                    <div
                        className="receipt-container"
                        ref={receiptRef}
                    >

                        <div className="receipt-header">
                            <img
                                src={clinicLogo}
                                alt="Krishna Advanced Physio Clinic"
                            />
                        </div>

                        <div className="receipt-success">
                            <div className="success-icon">✓</div>
                            <h1>Appointment Confirmed!</h1>
                        </div>

                        <div className="receipt-card">

                            <h2>Appointment Receipt</h2>

                            <div className="barcode">
                                <svg ref={barcodeRef}></svg>
                            </div>

                            <div className="receipt-row">
                                <strong>Appointment ID</strong>
                                <span>: {appointment.appointmentId}</span>
                            </div>

                            <div className="receipt-row">
                                <strong>Patient Name</strong>
                                <span>: {appointment.name}</span>
                            </div>

                            <div className="receipt-row">
                                <strong>WhatsApp Number</strong>
                                <span>: {appointment.whatsapp_number}</span>
                            </div>

                            <div className="receipt-row">
                                <strong>Appointment Date</strong>
                                <span className="highlight">
                                    : {formatDate(appointment.appointment_date)}
                                </span>
                            </div>

                            <div className="receipt-row">
                                <strong>Appointment Time</strong>
                                <span className="highlight">
                                    : {formatTime(appointment.appointment_time)}
                                </span>
                            </div>

                            <div className="receipt-row">
                                <strong>Amount Paid</strong>
                                <span>: Rs. {Number(payment.amount).toFixed(2)}</span>
                            </div>

                        </div>

                        <div className="receipt-guidelines">
                            <h3>Important Guidelines</h3>

                            <ul>
                                <li>
                                    Please arrive 15 minutes early and show this
                                    receipt at reception for confirmation. Late
                                    arrivals may be marked as missed and require
                                    re-booking with fee.
                                </li>

                                <li>
                                    Bring past medical records, prescriptions, or
                                    scans (X-ray/MRI) if available. Kindly inform
                                    the doctor about any medical history, fever,
                                    or pregnancy.
                                </li>
                            </ul>
                        </div>

                        <div className="receipt-footer">
                            <p>📍 M-38, Hakikat Nagar, Saharanpur</p>
                            <p>🌐 www.thekapc.com</p>
                            <p>📷 @krishnaphysiosaharanpur</p>
                            <p>🟢 +91 746 706 7466</p>
                        </div>

                    </div>

                </div>

                {/* POPUP ACTION BUTTONS */}

                <div className="receipt-modal-actions">

                    <button
                        type="button"
                        className="receipt-download-btn"
                        onClick={downloadPDF}
                    >
                        <FaDownload />
                        Download
                    </button>

                    <button
                        type="button"
                        className="receipt-share-btn"
                        onClick={shareReceipt}
                    >
                        <FaShareAlt />
                        Share
                    </button>

                </div>

            </div>

        </div>
    );
};

export default AppointmentReceipt;