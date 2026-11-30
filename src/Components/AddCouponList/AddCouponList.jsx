import React, { useEffect, useState } from "react";
import './AddCouponList.css'
import { BASE_URL } from "../../config/api";
import { toast } from "react-toastify";



export default function AddCouponList() {


    const [couponList, setCouponList] = useState([]);
    const [loading, setLoading] = useState(true);

    const [editCouponId, setEditCouponId] = useState(null);

    const [editCouponData, setEditCouponData] = useState({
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

    // ===========================
    // GET TOKEN
    // ===========================

    const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

    // ===========================
    // FETCH COUPON LIST
    // ===========================

    const fetchCoupons = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                `${BASE_URL}/api/coupon`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (data.success) {
                setCouponList(data.data);
            } else {
                setCouponList([]);
            }
        } catch (error) {
            console.log(error);
            setCouponList([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    // ===========================
    // DELETE api
    // ===========================

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this coupon?")) return;

        try {
            const response = await fetch(
                `${BASE_URL}/api/coupon/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await response.json();

            if (response.ok && data.success) {
                fetchCoupons();
            } else {
                toast.error(data.message || "Delete failed");
            }
        } catch (error) {
            console.log(error);
            toast.error("Something went wrong.");
        }
    };

    // ===========================
    // EDIT
    // ===========================

    const handleEdit = (coupon) => {
        setEditCouponId(coupon.id);

        setEditCouponData({
            coupon_code: coupon.coupon_code,
            description: coupon.description,
            discount_type: coupon.discount_type,
            discount_value: coupon.discount_value,
            max_discount: coupon.max_discount,
            minimum_amount: coupon.minimum_amount,
            start_date: coupon.start_date,
            expiry_date: coupon.expiry_date,
            total_usage_limit: coupon.total_usage_limit,
            per_user_limit: coupon.per_user_limit,
            used_count: coupon.used_count,
            is_active: coupon.is_active,
        });
    };

    // ===========================
    // INPUT CHANGE
    // ===========================

    const handleEditChange = (e) => {
        const { name, value } = e.target;

        setEditCouponData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // ===========================
    // UPDATE api
    // ===========================

    const handleSave = async (id) => {
        try {
            const response = await fetch(
                `${BASE_URL}/api/coupon/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        coupon_code: editCouponData.coupon_code,
                        description: editCouponData.description,
                        discount_type: editCouponData.discount_type,
                        discount_value: editCouponData.discount_value,
                        max_discount: editCouponData.max_discount,
                        minimum_amount: editCouponData.minimum_amount,
                        start_date: editCouponData.start_date,
                        expiry_date: editCouponData.expiry_date,
                        total_usage_limit: editCouponData.total_usage_limit,
                        per_user_limit: editCouponData.per_user_limit,
                        used_count: editCouponData.used_count,
                        is_active: editCouponData.is_active,
                    }),
                }
            );

            const data = await response.json();

            if (response.ok && data.success) {
                toast.success("Coupon Updated Successfully");
                setEditCouponId(null);
                fetchCoupons();
            } else {
                toast.error(data.message || "Update failed");
            }
        } catch (error) {
            console.log(error);
            toast.info("Something went wrong.");
        }
    };
    // ===========================
    // CANCEL
    // ===========================

    const handleCancel = () => {
        setEditCouponId(null);
    };

    return (
        <div className="container-coupon-list">
            <div className="content-coupon-list">
                <div className="header-coupon-list">
                    <h2 className="heading-coupon-list">
                        Coupon List
                    </h2>
                </div>

                <div className="table-wrapper-coupon-list">
                    <table className="table-coupon-list">
                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>Coupon Code</th>
                                <th>Description</th>
                                <th>Discount Type</th>
                                <th>Discount Value</th>
                                <th>Max Discount</th>
                                <th>Minimum Amount</th>
                                <th>Start Date</th>
                                <th>Expiry Date</th>
                                <th>Total Usage Limit</th>
                                <th>Per User Limit</th>
                                <th>Used Count</th>
                                <th>Is Active</th>
                                <th>Created At</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="15" className="loading-coupon-list">
                                        Loading...
                                    </td>
                                </tr>
                            ) : couponList.length > 0 ? (
                                couponList.map((coupon, index) => (
                                    <tr key={coupon.id}>
                                        <td>{index + 1}</td>

                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="coupon_code"
                                                    value={
                                                        editCouponData.coupon_code
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.coupon_code
                                            )}
                                        </td>

                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="description"
                                                    value={
                                                        editCouponData.description
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.description
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="discount_type"
                                                    value={
                                                        editCouponData.discount_type
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.discount_type
                                            )}
                                        </td>

                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="discount_value"
                                                    value={
                                                        editCouponData.discount_value
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.discount_value
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="max_discount"
                                                    value={
                                                        editCouponData.max_discount
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.max_discount
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="minimum_amount"
                                                    value={
                                                        editCouponData.minimum_amount
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.minimum_amount
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="date"
                                                    name="start_date"
                                                    value={
                                                        editCouponData.start_date.split('T')[0]
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.start_date.split('T')[0]
                                            )}
                                        </td>

                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="date"
                                                    name="expiry_date"
                                                    value={
                                                        editCouponData.expiry_date.split('T')[0]
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.expiry_date.split('T')[0]
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="total_usage_limit"
                                                    value={
                                                        editCouponData.total_usage_limit
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.total_usage_limit
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="per_user_limit"
                                                    value={
                                                        editCouponData.per_user_limit
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.per_user_limit
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="text"
                                                    name="used_count"
                                                    value={
                                                        editCouponData.used_count
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.used_count
                                            )}
                                        </td>
                                        {/* status */}
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <input
                                                    type="select"
                                                    name="is_active"
                                                    value={
                                                        editCouponData.is_active == true || 1 ? "Active" : "Inactive"
                                                    }
                                                    onChange={handleEditChange}
                                                    className="edit-input-coupon-list"
                                                />
                                            ) : (
                                                coupon.is_active === true || coupon.is_active === 1 ? "Active" : "Inactive"
                                            )}
                                        </td>
                                        <td>
                                            {editCouponId === coupon.id ? (
                                                <>
                                                    <button
                                                        className="save-button-coupon-list"
                                                        onClick={() =>
                                                            handleSave(coupon.id)
                                                        }
                                                    >
                                                        Save
                                                    </button>

                                                    <button
                                                        className="cancel-button-coupon-list"
                                                        onClick={handleCancel}
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        className="edit-button-coupon-list"
                                                        onClick={() =>
                                                            handleEdit(coupon)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        className="delete-button-coupon-list"
                                                        onClick={() =>
                                                            handleDelete(
                                                                coupon.id
                                                            )
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6">
                                        No Coupon Found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}