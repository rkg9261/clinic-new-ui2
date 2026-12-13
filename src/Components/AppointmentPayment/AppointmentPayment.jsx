import React, { useEffect, useState } from 'react';
import './AppointmentPayment.css';
import { API } from '../../config/api';
import AppointmentReceiptImage from '../AppointmentReceipt/AppointmentReceiptImage';

import {
  FaTimes,
  FaCalendarAlt,
  FaClock,
  FaUser,
  FaPhoneAlt,
  FaCreditCard,
  FaLock,
  FaRupeeSign,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaRedo,
  FaArrowLeft,
  FaSpinner,
} from 'react-icons/fa';

const AppointmentPayment = ({ appointment, onClose }) => {
  /* RAZORPAY TEST CONFIG*/

  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [razorpayOrder, setRazorpayOrder] = useState(null);

  //const BASE_AMOUNT = Number(appointment?.paymentAmount || 300);
  /* APPOINTMENT AMOUNT */

  const BASE_AMOUNT = Number(
    couponData?.appointmentFee ?? razorpayOrder?.bookingAmount ?? appointment?.paymentAmount ?? 300
  );

  //const DISCOUNT_AMOUNT = Number(couponData?.discount_amount || 0);
  /* DISCOUNT AMOUNT */

  const DISCOUNT_AMOUNT = Number(couponData?.discountAmount ?? razorpayOrder?.discountAmount ?? 0);

  const FINAL_AMOUNT = Math.max(0, BASE_AMOUNT - DISCOUNT_AMOUNT);
  /* FINAL AMOUNT */

  const RAZORPAY_AMOUNT = Number(
    couponData?.payableAmount ?? razorpayOrder?.paymentAmount ?? appointment?.paymentAmount ?? 300
  );

  const RAZORPAY_KEY_ID =
    couponData?.razorpayKeyId || razorpayOrder?.razorpayKeyId || appointment?.razorpayKeyId;

  const RAZORPAY_ORDER_ID =
    couponData?.razorpayOrderId || razorpayOrder?.razorpayOrderId || appointment?.razorpayOrderId;

  // const RAZORPAY_AMOUNT =
  //   Number(
  //     razorpayOrder?.paymentAmount ?? appointment?.paymentAmount ?? 300
  //   );

  /*PAYMENT STATES */

  const [paymentLoading, setPaymentLoading] = useState(false);

  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const [paymentFailed, setPaymentFailed] = useState(false);

  const [paymentError, setPaymentError] = useState('');

  const [paymentInformation, setPaymentInformation] = useState({
    paymentId: '',
    orderId: '',
    signature: '',
  });

  /*LOAD RAZORPAY SCRIPT*/

  useEffect(() => {
    if (document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      return;
    }

    const script = document.createElement('script');

    script.src = 'https://checkout.razorpay.com/v1/checkout.js';

    script.async = true;

    document.body.appendChild(script);

    return () => {
      // Razorpay can reuse this script.
    };
  }, []);

  // Apply coupon function
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter coupon code');
      return;
    }

    try {
      setCouponLoading(true);
      setCouponError('');
      //setCouponData(null);

      const response = await fetch(API.COUPON_VALIDATE, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          appointmentId: appointment?.appointmentId,
          coupon_code: couponCode.trim().toUpperCase(),
        }),
      });

      const result = await response.json();
      console.log('Coupon API response:', result);

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || 'Invalid coupon');
      }

      if (result.success) {
        console.log('Original:', result.data.appointmentFee);
        console.log('Discount:', result.data.discountAmount);
        console.log('Payable:', result.data.payableAmount);
        //RAZORPAY_AMOUNT = Number(result.data.payableAmount);
        //setCouponData(result.data);
        //console.log('Coupon Data:', couponData);
      }

      setCouponData(result.data);
      console.log('Coupon data received:', result.data);
    } catch (error) {
      setCouponData(null);
      setCouponError(error.message);
    } finally {
      setCouponLoading(false);
    }
  };

  /*OPEN RAZORPAY */

  const handlePayNow = async () => {
    try {
      setPaymentLoading(true);
      setPaymentFailed(false);
      setPaymentSuccess(false);
      setPaymentError('');

      // const orderResponse = await fetch(API.CREATE_ORDER_WITH_COUPON, {
      const orderResponse = await fetch(API.CREATE_PAYMENT_ORDER, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          appointmentId: appointment?.appointmentId,
          coupon_code: couponData?.couponCode || null,
        }),
      });

      const orderResult = await orderResponse.json();

      if (!orderResponse.ok || !orderResult.success) {
        throw new Error(orderResult.message || 'Unable to create payment order');
      }

      setRazorpayOrder(orderResult.data);
      const orderData = orderResult.data;

      if (
        !orderData.razorpayOrderId ||
        !orderData.razorpayKeyId ||
        !Number.isFinite(Number(orderData.razorpayAmount)) ||
        Number(orderData.razorpayAmount) <= 0
      ) {
        throw new Error('Invalid Razorpay order details.');
      }

      /*====================================
        VALIDATE KEY
      ====================================*/
      //console.log('RAZORPAY_ORDER:', razorpayOrder);
      console.log('orderData:', orderData);
      // console.log('RAZORPAY_KEY_ID:', razorpayOrder.razorpayKeyId);
      // console.log('RAZORPAY_ORDER_ID:', razorpayOrder.razorpayOrderId);
      // console.log('RAZORPAY_AMOUNT:', razorpayOrder.razorpayAmount);
      // console.log('APPOINTMENT:', appointment);
      // console.log('COUPON DATA:', couponData);
      // console.log('FINAL AMOUNT:', FINAL_AMOUNT);

      console.log('razorpayOrder', razorpayOrder);
      console.log('couponData?.razorpayKeyId', couponData);
      console.log('appointment?.razorpayKeyId', appointment);

      console.log('RAZORPAY_KEY_ID:', RAZORPAY_KEY_ID);
      if (!orderData.razorpayKeyId) {
        throw new Error('Razorpay Key ID is missing.');
      }

      /*====================================
        VALIDATE ORDER ID
      ====================================*/

      if (!orderData.razorpayOrderId) {
        throw new Error('Razorpay Order ID is missing.');
      }

      /*====================================
        CHECK RAZORPAY SCRIPT
      ====================================*/

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout is still loading. Please try again.');
      }

      /*====================================
        RAZORPAY OPTIONS
      ====================================*/

      const options = {
        // key: RAZORPAY_KEY_ID,
        // amount: Math.round(RAZORPAY_AMOUNT * 100), // Convert to paise
        // currency: "INR",
        // name: "Krishna Advance Physio Clinic",
        // description: "Appointment Payment",
        // order_id: RAZORPAY_ORDER_ID,

        key: orderData.razorpayKeyId,

        // Exact amount created by backend, in paise
        amount: couponData?.payableAmount
          ? Number(couponData.payableAmount)
          : Number(orderData.razorpayAmount),

        //currency: orderData.currency || 'INR',
        currency: 'INR',

        order_id: orderData.razorpayOrderId,

        name: 'Krishna Advance Physio Clinic',
        description: 'Appointment Payment',

        /* PREFILL */

        prefill: {
          name: appointment?.name || '',

          contact: appointment?.whatsapp_number?.replace('+91', '') || '',
        },

        /* NOTES */

        notes: {
          appointmentId: String(appointment?.appointmentId || ''),

          patientName: appointment?.name || '',
        },

        /* THEME */

        theme: {
          color: '#00796b',
        },

        /*====================================
          PAYMENT SUCCESS
        ====================================*/

        handler: async function (response) {
          console.log('RAZORPAY SUCCESS:', response);

          try {
            setPaymentLoading(true);

            /*====================================
                VERIFY PAYMENT WITH BACKEND
              ====================================*/

            const verifyResponse = await fetch(
              API.VERIFY_PAYMENT,
              //`${API.BASE_URL}/api/payments/verify`,
              {
                method: 'POST',

                headers: {
                  'Content-Type': 'application/json',

                  Accept: 'application/json',
                },

                body: JSON.stringify({
                  appointmentId: appointment?.appointmentId,

                  razorpay_order_id: response.razorpay_order_id,

                  razorpay_payment_id: response.razorpay_payment_id,

                  razorpay_signature: response.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            console.log('PAYMENT VERIFY RESPONSE:', verifyData);

            /*====================================
                VERIFICATION FAILED
              ====================================*/

            // if (!verifyResponse.ok || !verifyData.success) {

            //   throw new Error(
            //     verifyData.message || "Payment verification failed."
            //   );

            // }

            /*====================================
                STORE PAYMENT INFORMATION
              ====================================*/

            setPaymentInformation({
              paymentId: response.razorpay_payment_id,

              orderId: response.razorpay_order_id,

              signature: response.razorpay_signature,
            });

            /*====================================
                PAYMENT SUCCESS
              ====================================*/

            setPaymentLoading(false);

            setPaymentFailed(false);

            setPaymentSuccess(true);
          } catch (error) {
            console.error('PAYMENT VERIFICATION ERROR:', error);

            setPaymentLoading(false);

            setPaymentSuccess(false);

            setPaymentFailed(true);

            setPaymentError(error.message || 'Payment verification failed.');
          }
        },

        /*====================================
          MODAL DISMISS
        ====================================*/

        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
          },
        },
      };

      /*====================================
        CREATE RAZORPAY INSTANCE
      ====================================*/

      const razorpay = new window.Razorpay(options);

      /*====================================
        PAYMENT FAILED
      ====================================*/

      razorpay.on(
        'payment.failed',

        function (response) {
          console.error('RAZORPAY PAYMENT FAILED:', response);

          const errorDescription =
            response?.error?.description || response?.error?.reason || 'Payment failed.';

          setPaymentError(errorDescription);

          setPaymentLoading(false);

          setPaymentSuccess(false);

          setPaymentFailed(true);
        }
      );

      /*====================================
        OPEN RAZORPAY
      ====================================*/

      razorpay.open();
    } catch (error) {
      console.error('RAZORPAY ERROR:', error);

      setPaymentLoading(false);

      setPaymentFailed(true);

      setPaymentError(error.message || 'Unable to open Razorpay Checkout.');
    }
  };
  //old code for handlePayNow function is commented out below. It seems like you want to keep it for reference or future use.
  // const handlePayNow = () => {

  //   try {

  //     setPaymentLoading(true);

  //     setPaymentFailed(false);

  //     setPaymentSuccess(false);

  //     setPaymentError("");

  //     /*  VALIDATE KEY */

  //     if (!RAZORPAY_KEY_ID) {

  //       throw new Error(
  //         "Razorpay Test Key ID is missing."
  //       );

  //     }

  //     /* VALIDATE ORDER ID   */

  //     if (!RAZORPAY_ORDER_ID) {

  //       throw new Error(
  //         "Razorpay Test Order ID is missing."
  //       );

  //     }

  //     /* CHECK RAZORPAY SCRIPT*/

  //     if (!window.Razorpay) {

  //       throw new Error(
  //         "Razorpay Checkout is still loading. Please try again."
  //       );

  //     }

  //     /* RAZORPAY OPTIONS*/

  //     const options = {

  //       key: RAZORPAY_KEY_ID,

  //       amount: RAZORPAY_AMOUNT,

  //       currency: "INR",

  //       name:
  //         "Krishna Advance Physio Clinic",

  //       description:
  //         "Test Appointment Payment",

  //       order_id:
  //         RAZORPAY_ORDER_ID,

  //       /*   PREFILL */

  //       prefill: {

  //         name:
  //           appointment?.name || "",

  //         contact:
  //           appointment?.whatsapp_number
  //             ? `+91${appointment.whatsapp_number}`
  //             : "",

  //       },

  //       /* NOTES*/

  //       notes: {

  //         appointmentId:
  //           String(
  //             appointment?.appointmentId || ""
  //           ),

  //         patientName:
  //           appointment?.name || "",

  //       },

  //       /* THEME*/

  //       theme: {

  //         color: "#00796b",

  //       },

  //       /* SUCCESS  */

  //       handler: function (
  //         response
  //       ) {

  //         console.log(
  //           "RAZORPAY SUCCESS:",
  //           response
  //         );

  //         /*
  //           Razorpay returns:

  //           response.razorpay_payment_id
  //           response.razorpay_order_id
  //           response.razorpay_signature
  //         */

  //         setPaymentInformation({

  //           paymentId:
  //             response.razorpay_payment_id,

  //           orderId:
  //             response.razorpay_order_id,

  //           signature:
  //             response.razorpay_signature,

  //         });

  //         setPaymentLoading(false);

  //         setPaymentFailed(false);

  //         setPaymentSuccess(true);

  //       },

  //       /* MODAL DISMISS */

  //       modal: {

  //         ondismiss: function () {

  //           setPaymentLoading(false);

  //         },

  //       },

  //     };

  //     /* CREATE RAZORPAY INSTANCE*/

  //     const razorpay =
  //       new window.Razorpay(options);

  //     /* PAYMENT FAILED*/

  //     razorpay.on(
  //       "payment.failed",
  //       function (response) {

  //         console.error(
  //           "RAZORPAY PAYMENT FAILED:",
  //           response
  //         );

  //         const errorDescription =
  //           response?.error?.description ||
  //           response?.error?.reason ||
  //           "Payment failed.";

  //         setPaymentError(
  //           errorDescription
  //         );

  //         setPaymentLoading(false);

  //         setPaymentSuccess(false);

  //         setPaymentFailed(true);

  //       }
  //     );

  //     /* OPEN RAZORPAY CHECKOUT*/

  //     razorpay.open();

  //   } catch (error) {

  //     console.error(
  //       "RAZORPAY ERROR:",
  //       error
  //     );

  //     setPaymentLoading(false);

  //     setPaymentFailed(true);

  //     setPaymentError(
  //       error.message ||
  //       "Unable to open Razorpay Checkout."
  //     );

  //   }

  // };

  /*RETRY*/

  const handleRetry = () => {
    setPaymentFailed(false);

    setPaymentError('');

    setPaymentLoading(false);

    setTimeout(() => {
      handlePayNow();
    }, 100);
  };

  /*CLOSE*/

  const handleClose = () => {
    if (paymentLoading) {
      return;
    }

    if (onClose) {
      onClose();
    }
  };

  /*SUCCESS SCREEN*/

  if (paymentSuccess) {
    return (
      /* OLD SUCCESS SCREEN */
      /*
            <div className="appointment-payment-overlay">
      
              <div className="appointment-payment-modal">
      
                <button
                  className="appointment-payment-close"
                  onClick={handleClose}
                >
                  <FaTimes />
                </button>
      
      
                <div className="appointment-payment-success">
      
                  <div className="appointment-payment-success-icon">
      
                    <FaCheckCircle />
      
                  </div>
      
      
                  <h2>
                    Payment Successful
                  </h2>
      
      
                  <p className="appointment-payment-success-text">
      
                    Razorpay Test Payment was
                    completed successfully.
      
                  </p>
      
      
                  <div className="appointment-payment-success-details">
      
                    <div className="appointment-payment-detail-row">
      
                      <span>
                        Amount
                      </span>
      
                      <strong>
                        ₹
                        {(
                          RAZORPAY_AMOUNT / 100
                        ).toFixed(2)}
                      </strong>
      
                    </div>
      
      
                    <div className="appointment-payment-detail-row">
      
                      <span>
                        Payment ID
                      </span>
      
                      <strong>
                        {paymentInformation.paymentId}
                      </strong>
      
                    </div>
      
      
                    <div className="appointment-payment-detail-row">
      
                      <span>
                        Order ID
                      </span>
      
                      <strong>
                        {paymentInformation.orderId}
                      </strong>
      
                    </div>
      
      
                    <div className="appointment-payment-detail-row">
      
                      <span>
                        Appointment
                      </span>
      
                      <strong>
                        #{appointment?.appointmentId || "-"}
                      </strong>
      
                    </div>
      
                  </div>
      
      
                  <button
                    className="appointment-payment-success-button"
                    onClick={handleClose}
                  >
                    Done
                  </button>
      
                </div>
      
              </div>
      
            </div>
      */

      /* NEW SUCCESS SCREEN */
      // <AppointmentReceipt
      //   appointment={appointment}
      //   payment={{
      //     amount: RAZORPAY_AMOUNT,
      //     paymentId: paymentInformation.paymentId,
      //     orderId: paymentInformation.orderId,
      //     signature: paymentInformation.signature
      //   }}
      //   onClose={handleClose}
      // />

      <AppointmentReceiptImage
        appointment={{
          ...appointment,
          coupon_code: couponData?.coupon_code || null,
          discount_amount: DISCOUNT_AMOUNT,
          payable_amount: RAZORPAY_AMOUNT,
        }}
        payment={{
          amount: RAZORPAY_AMOUNT,
          paymentId: paymentInformation.paymentId,
          orderId: paymentInformation.orderId,
          signature: paymentInformation.signature,
        }}
        onClose={handleClose}
      />
    );
  }

  /*
     FAILURE SCREEN
  */

  if (paymentFailed) {
    return (
      <div className="appointment-payment-overlay">
        <div className="appointment-payment-modal">
          <button className="appointment-payment-close" onClick={handleClose}>
            <FaTimes />
          </button>

          <div className="appointment-payment-failure">
            <div className="appointment-payment-failure-icon">
              <FaExclamationTriangle />
            </div>

            <h2>Payment Failed</h2>

            <p className="appointment-payment-failure-text">
              {paymentError || 'Your Razorpay test payment failed.'}
            </p>

            <div className="appointment-payment-failure-amount">
              <FaRupeeSign />

              {RAZORPAY_AMOUNT.toFixed(2)}
            </div>

            <button className="appointment-payment-retry-button" onClick={handleRetry}>
              <FaRedo />
              Retry Payment
            </button>

            <button
              className="appointment-payment-back-button"
              onClick={() => {
                setPaymentFailed(false);

                setPaymentError('');
              }}
            >
              <FaArrowLeft />
              Back to Payment
            </button>
          </div>
        </div>
      </div>
    );
  }

  /*
     MAIN PAYMENT UI
  */

  return (
    <div className="appointment-payment-overlay">
      <div className="appointment-payment-modal">
        {/* 
            HEADER
         */}

        <div className="appointment-payment-header">
          <div>
            <h2>Appointment Payment</h2>

            <p>Secure Razorpay Payment</p>
          </div>

          <button
            className="appointment-payment-close"
            onClick={handleClose}
            disabled={paymentLoading}
          >
            <FaTimes />
          </button>
        </div>

        {/* 
            APPOINTMENT
         */}

        <div className="appointment-payment-appointment-card">
          <div className="appointment-payment-card-title">Appointment Details</div>

          <div className="appointment-payment-info-grid">
            <div className="appointment-payment-info-item">
              <FaUser />

              <div>
                <span>Patient</span>

                <strong>{appointment?.name || '-'}</strong>
              </div>
            </div>

            <div className="appointment-payment-info-item">
              <FaPhoneAlt />

              <div>
                <span>Mobile</span>

                <strong>{appointment?.whatsapp_number || '-'}</strong>
              </div>
            </div>

            <div className="appointment-payment-info-item">
              <FaCalendarAlt />

              <div>
                <span>Date</span>

                <strong>{appointment?.appointment_date || '-'}</strong>
              </div>
            </div>

            <div className="appointment-payment-info-item">
              <FaClock />

              <div>
                <span>Time</span>

                <strong>
                  {appointment?.appointment_time || '-'}

                  {appointment?.appointment_time_to ? ` - ${appointment.appointment_time_to}` : ''}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* COUPON SECTION */}

        <div className="appointment-payment-coupon">
          <h3>Have a Coupon Code?</h3>

          <div className="coupon-input-row">
            <input
              type="text"
              placeholder="Enter coupon code"
              value={couponCode}
              onChange={(e) => {
                setCouponCode(e.target.value.toUpperCase());
                setCouponError('');
                setCouponData(null);
                //setRazorpayOrder(null);
              }}
              disabled={paymentLoading}
            />

            <button
              type="button"
              onClick={handleApplyCoupon}
              disabled={couponLoading || paymentLoading}
            >
              {couponLoading ? 'Applying...' : 'Apply'}
            </button>
          </div>

          {couponError && <p className="coupon-error">{couponError}</p>}

          {couponData && (
            <p className="coupon-success">Coupon {couponData.coupon_code} applied successfully!</p>
          )}
        </div>

        {/* 
            AMOUNT
         */}

        {/* <div className="appointment-payment-amount-section">

          <div className="appointment-payment-amount-label">

            Amount To Be Paid

          </div>


          <div className="appointment-payment-amount">

            <FaRupeeSign />

            {RAZORPAY_AMOUNT.toFixed(2)}

          </div>


          <p className="appointment-payment-test-note">Razorpay Test Mode</p>

        </div> */}

        <div className="appointment-payment-amount-section">
          <div className="payment-price-row">
            <span>Appointment Fee</span>
            <strong>₹{BASE_AMOUNT.toFixed(2)}</strong>
          </div>

          {DISCOUNT_AMOUNT > 0 && (
            <div className="payment-price-row discount-row">
              <span>Coupon Discount</span>
              <strong>- ₹{DISCOUNT_AMOUNT.toFixed(2)}</strong>
            </div>
          )}

          <div className="payment-price-total">
            <span>Amount To Be Paid</span>

            <strong>₹{RAZORPAY_AMOUNT.toFixed(2)}</strong>
          </div>
        </div>

        {/* 
            PAY
         */}

        <button
          type="button"
          className="appointment-payment-pay-button"
          onClick={handlePayNow}
          disabled={paymentLoading}
        >
          {paymentLoading ? (
            <>
              <FaSpinner className="appointment-payment-spinner" />
              Opening Razorpay...
            </>
          ) : (
            <>
              <FaCreditCard />
              Pay ₹{RAZORPAY_AMOUNT.toFixed(2)}
            </>
          )}
        </button>

        {/* 
            SECURITY
         */}

        <div className="appointment-payment-security">
          <div>
            <FaLock />

            <span>Razorpay Secure Checkout</span>
          </div>

          {/* <div>

            <FaShieldAlt />

            <span>
              Test Mode
            </span>

          </div> */}
        </div>

        {/* 
            TEST WARNING
         */}

        {/* <div className="appointment-payment-test-warning">

          <strong>
            TEST MODE
          </strong>

          <span>
            No real money will be deducted.
          </span>

        </div> */}
      </div>
    </div>
  );
};

export default AppointmentPayment;
