import React, { useRef, useEffect } from "react";
import html2canvas from "html2canvas";
import JsBarcode from "jsbarcode";

import {
    FaDownload,
    FaShareAlt,
    FaTimes
} from "react-icons/fa";

import "./AppointmentReceipt.css";
import clinicLogo from "../../assets/krishna-logo.png";

const AppointmentReceiptImage = ({
    appointment,
    payment,
    onClose
}) => {

    const receiptRef = useRef(null);
    const barcodeRef = useRef(null);

    // Generate Barcode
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


    // Format Date
    const formatDate = (date) => {

        if (!date) return "";

        const dateOnly = String(date).split("T")[0];

        const [year, month, day] = dateOnly.split("-");

        return `${day}-${month}-${year}`;
    };


    // Format Time
    const formatTime = (time) => {

        if (!time) return "";

        const [hour, minute] = time.split(":");

        const h = Number(hour);

        const suffix = h >= 12 ? "PM" : "AM";

        return `${String(h % 12 || 12).padStart(2, "0")}:${minute} ${suffix}`;
    };


    // Generate Receipt Image
    const generateReceiptImage = async () => {

        if (!receiptRef.current) {
            throw new Error("Receipt element not found");
        }

        // Wait for images to load
        const images = receiptRef.current.querySelectorAll("img");

        await Promise.all(
            Array.from(images).map((img) => {

                if (img.complete) {
                    return Promise.resolve();
                }

                return new Promise((resolve) => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });

            })
        );

        const canvas = await html2canvas(
            receiptRef.current,
            {
                scale: 3,
                useCORS: true,
                allowTaint: false,
                backgroundColor: "#ffffff",
                logging: false
            }
        );

        return new Promise((resolve, reject) => {

            canvas.toBlob(
                (blob) => {

                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error("Image generation failed"));
                    }

                },
                "image/png"
            );

        });

    };


    // Download Receipt Image
    const downloadImage = async () => {

        try {

            const blob = await generateReceiptImage();

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = url;

            link.download = `Appointment-${appointment.appointmentId}.png`;

            document.body.appendChild(link);

            link.click();

            document.body.removeChild(link);

            URL.revokeObjectURL(url);

        }
        catch (error) {

            console.error("Receipt image error:", error);

            alert("Unable to generate receipt image.");

        }

    };


    // Share Receipt Image
    const shareReceipt = async () => {

        try {

            const blob = await generateReceiptImage();

            const file = new File(
                [blob],
                `Appointment-${appointment.appointmentId}.png`,
                {
                    type: "image/png"
                }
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

            }
            else {

                // Fallback: Download image
                await downloadImage();

                alert("Receipt image downloaded. You can now share it.");

            }

        }
        catch (error) {

            if (error.name !== "AbortError") {

                console.error("Receipt sharing error:", error);

                alert("Unable to share receipt.");

            }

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

                                <span>
                                    : Rs. {Number(payment.amount).toFixed(2)}
                                </span>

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
                        onClick={downloadImage}
                    >

                        <FaDownload />

                        Download Image

                    </button>


                    <button
                        type="button"
                        className="receipt-share-btn"
                        onClick={shareReceipt}
                    >

                        <FaShareAlt />

                        Share Image

                    </button>

                </div>

            </div>

        </div>

    );

};

export default AppointmentReceiptImage;
