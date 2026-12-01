import React, { useState } from "react";
import "./AddCoupon.css";
import Cookies from "js-cookie";
import { BASE_URL } from "../../config/api";
import { toast } from "react-toastify";
export default function AddCoupon() {
    const today = new Date().toLocaleDateString('en-CA');


    const [formData, setFormData] = useState({
        couponCode: "",
        description: "",
        discountType: "",
        discountValue: "",
        maxDiscount: "",
        minimumAmount: "",
        startDate: today,
        expiryDate: "",
        totalUsageLimit: "",
        perUserLimit: "",
        usedCount: "",
        isActive: true,
        createdAt: "",
        updatedAt: "",

    });

    const [loading, setLoading] = useState(false);



    const handleChange = (e) => {
        const { name, value } = e.target;

        // Allow only numbers in mobile field
        // if (name === "mobile") {
        //     if (!/^\d*$/.test(value)) return;
        // }

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log("form data:", formData);
        // Validation
        if (
            !formData.couponCode.trim() ||
            !formData.discountType.trim() ||
            !formData.discountValue.trim() ||
            !formData.maxDiscount.trim() ||
            !formData.minimumAmount.trim() ||
            !formData.startDate.trim() ||
            !formData.expiryDate.trim() ||
            !formData.totalUsageLimit.trim() ||
            !formData.perUserLimit.trim() ||
            !formData.usedCount.trim()
        ) {
            toast.info("Please fill all fields.");
            return;
        }

        // if (formData.mobile.length !== 10) {
        //     toast.info("Mobile number must be exactly 10 digits.");
        //     return;
        // }

        try {
            setLoading(true);

            // Get JWT Token
            const token =
                Cookies.get("token") || localStorage.getItem("token");

            if (!token) {
                toast.error("Login session expired. Please login again.");
                return;
            }

            // ===========================
            // Console Logs
            // ===========================
            console.log("========== ADD COUPON REQUEST ==========");
            console.log("API URL:", BASE_URL);
            console.log("JWT Token:", token);

            const requestBody = {
                couponCode: formData.couponCode,
                description: formData.description,
                discountType: formData.discountType,
                discountValue: formData.discountValue,
                maxDiscount: formData.maxDiscount,
                minimumAmount: formData.minimumAmount,
                startDate: formData.startDate,
                expiryDate: formData.expiryDate,
                totalUsageLimit: formData.totalUsageLimit,
                perUserLimit: formData.perUserLimit,
                usedCount: formData.usedCount,
                isActive: formData.isActive,
            };

            console.log("Request Body:", requestBody);

            // ===========================
            // API Call
            // ===========================
            const response = await fetch(`${BASE_URL}/api/coupon`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(requestBody),
            });

            console.log("Response Status:", response.status);

            const data = await response.json();

            console.log("API Response:", data);
            console.log("===================================");

            if (response.ok && data.success) {
                toast.success(data.message || "Coupon added successfully.");

                setFormData({
                    couponCode: "",
                    description: "",
                    discountType: "",
                    discountValue: "",
                    maxDiscount: "",
                    minimumAmount: "",
                    startDate: "",
                    expiryDate: "",
                    totalUsageLimit: "",
                    perUserLimit: "",
                    usedCount: "",
                    isActive: true,
                });
            } else {
                toast.error(data.message || "Unable to add coupon.");
            }
        } catch (error) {
            console.error("========== ADD COUPON ERROR ==========");
            console.error("Error:", error);
            console.log("Form Data:", formData);
            console.log("=====================================");
            toast.info("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-coupon-form">
            <div className="card-coupon-form">
                <h2 className="heading-coupon-form">Add Coupon</h2>

                <form className="form-coupon-form" onSubmit={handleSubmit}>
                    {/* Coupon Code */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Coupon Code</label>

                        <input
                            type="text"
                            name="couponCode"
                            value={formData.couponCode}
                            onChange={handleChange}
                            placeholder="Enter coupon code"
                            className="input-coupon-form"
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Description</label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Enter description"
                            className="textarea-coupon-form"
                            rows={4}
                        />
                    </div>
                    {/* Discount Type */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Discount Type</label>

                        <select
                            name="discountType"
                            value={formData.discountType}
                            onChange={handleChange}
                            className="form-select-settings-form"
                            required
                        >
                            <option value="">Select Discount Type</option>
                            <option value="Percentage">Percentage</option>
                            <option value="Fixed">Fixed Amount</option>
                        </select>
                    </div>
                    {/* Discount Value */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Discount Value</label>
                        <input
                            type="number"
                            name="discountValue"
                            value={formData.discountValue}
                            onChange={handleChange}
                            placeholder="Enter discount value"
                            className="input-coupon-form"
                            required
                        />
                    </div>

                    {/* Max Discount */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Max Discount</label>
                        <input
                            type="number"
                            name="maxDiscount"
                            value={formData.maxDiscount}
                            onChange={handleChange}
                            placeholder="Enter max discount"
                            className="input-coupon-form"
                            required
                        />
                    </div>

                    {/* Minimum Amount */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Minimum Amount</label>
                        <input
                            type="number"
                            name="minimumAmount"
                            value={formData.minimumAmount}
                            onChange={handleChange}
                            placeholder="Enter minimum amount"
                            className="input-coupon-form"
                            required
                        />
                    </div>
                    {/* Start Date */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Start Date</label>
                        <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            className="input-coupon-form"
                            required
                        />
                    </div>
                    {/* Expiry Date */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Expiry Date</label>
                        <input
                            type="date"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleChange}
                            className="input-coupon-form"
                            required
                        />
                    </div>
                    {/* Total Usage Limit */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Total Usage Limit</label>
                        <input
                            type="number"
                            name="totalUsageLimit"
                            value={formData.totalUsageLimit}
                            onChange={handleChange}
                            placeholder="Enter total usage limit"
                            className="input-coupon-form"
                            required
                        />
                    </div>
                    {/* Per User Limit */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Per User Limit</label>
                        <input
                            type="number"
                            name="perUserLimit"
                            value={formData.perUserLimit}
                            onChange={handleChange}
                            placeholder="Enter per user limit"
                            className="input-coupon-form"
                            required
                        />
                    </div>
                    {/* Used Count */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Used Count</label>
                        <input
                            type="number"
                            name="usedCount"
                            value={formData.usedCount}
                            onChange={handleChange}
                            placeholder="Enter used count"
                            className="input-coupon-form"
                            required
                        />
                    </div>
                    {/* Is Active */}
                    <div className="group-coupon-form">
                        <label className="label-coupon-form">Is Active</label>
                        <select
                            name="isActive"
                            value={formData.isActive}
                            onChange={handleChange}
                            className="input-coupon-form"
                            required
                        >
                            <option value={true}>Yes</option>
                            <option value={false}>No</option>
                        </select>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="button-coupon-form"
                        disabled={loading}
                    >
                        {loading ? "Adding Coupon..." : "Add Coupon"}
                    </button>
                </form>
            </div>
        </div>
    );
}