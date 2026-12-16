import React, { useState, useRef } from 'react';
import './AddAppointmentForm.css';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from '../../config/api';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';
import {
  FaUser,
  FaBirthdayCake,
  FaWhatsapp,
  FaCalendarAlt,
  FaClock,
  FaVenusMars,
  FaCheckCircle,
  FaExclamationCircle,
} from 'react-icons/fa';
//region AddAppointmentForm Component
export default function AddAppointmentForm() {
  const navigate = useNavigate();

  const formRef = useRef(null);

  const [loadingDates, setLoadingDates] = useState(false);
  const [dates1, setDates] = useState([]);
  const [availableTimeSlots2, setAvailableTimeSlots2] = useState([]);
  const TIME_SLOTS = [
    //this can be empty
    {
      label: '10:30 AM',
      from: '10:30 AM',
      to: '11:00 AM',
    },

    {
      label: '11:00 AM',
      from: '11:00 AM',
      to: '11:30 AM',
    },

    {
      label: '11:30 AM',
      from: '11:30 AM',
      to: '12:00 PM',
    },

    {
      label: '12:00 PM',
      from: '12:00 PM',
      to: '12:30 PM',
    },

    {
      label: '12:30 PM',
      from: '12:30 PM',
      to: '01:00 PM',
    },

    {
      label: '05:15 PM',
      from: '05:15 PM',
      to: '05:45 PM',
    },

    {
      label: '06:00 PM',
      from: '06:00 PM',
      to: '06:30 PM',
    },

    {
      label: '06:30 PM',
      from: '06:30 PM',
      to: '07:00 PM',
    },
  ];
  // ==========================================
  // FORM STATE
  // ==========================================
  const appointmentFee = 300;
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    whatsapp_number: '',
    //address: '',
    //problem: '',
    appointmentType: 'Instant',
    appointment_date: '',
    appointment_time: '',
    appointment_fee: appointmentFee, // Set the appointment fee here
    cash: '',
    upi: '',
    total: '',
  });
  //scroll to top on page load
  React.useEffect(() => {
    window.scrollTo(0, 0);
    loadAvailableDates();
  }, []);

  const convertTimeToMinutes = (timeString) => {
    const [time, modifier] = timeString.split(' ');

    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours !== 12) {
      hours += 12;
    }

    if (modifier === 'AM' && hours === 12) {
      hours = 0;
    }

    return hours * 60 + minutes;
  };

  const loadAvailableDates = async () => {
    try {
      setLoadingDates(true);

      const token = localStorage.getItem('token');
      const user = JSON.parse(Cookies.get('user') || 'null');

      const loginUserId = user?.id;

      console.log('Login User ID:', loginUserId);
      console.log('url', `${BASE_URL}/api/appointment-availability/next-7-days/4`);
      const response = await fetch(`${BASE_URL}/api/appointment-availability/next-7-days/4`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load availability.');
      }
      console.log('Result:', result);
      const formattedDates = (result.data || []).map((day) => ({
        value: day.date.split('T')[0],

        label: day.date.split('T')[0].split('-').reverse().join('-'),

        dayName: day.day_name,

        status: day.status,

        reason: day.reason,

        isWorking: day.status === 'WORKING',

        morningEnabled: Number(day.morning_enabled) === 1,

        morningStartTime: day.morning_start_time,

        morningEndTime: day.morning_end_time,

        eveningEnabled: Number(day.evening_enabled) === 1,

        eveningStartTime: day.evening_start_time,

        eveningEndTime: day.evening_end_time,
      }));
      console.log('Formatted Dates:', formattedDates);
      setDates(formattedDates);
      //console.log("Available Dates1 Loaded:", dates1);
    } catch (error) {
      console.error('Failed to load appointment dates:', error);

      setDates([]);
    } finally {
      setLoadingDates(false);
    }
  };

  /*====================================
    GET AVAILABLE TIME SLOTS

    TODAY:
    CURRENT TIME + 40 MINUTES

    FUTURE DATE:
    ALL SLOTS
  ====================================*/

  const getAvailableTimeSlots = (selectedDate) => {
    /*----------------------------------
      NO DATE SELECTED
    ----------------------------------*/

    // if (!selectedDate) {
    //   return TIME_SLOTS;
    // }

    /*----------------------------------
      FUTURE DATE
    ----------------------------------*/

    // if (selectedDate !== today) {
    //   return TIME_SLOTS;
    // }

    /*----------------------------------
      TODAY
    ----------------------------------*/

    const currentDate = new Date();

    const currentHours = currentDate.getHours();

    const currentMinutes = currentDate.getMinutes();

    const currentTimeInMinutes = currentHours * 60 + currentMinutes;

    const minimumBookingTime = currentTimeInMinutes + 40;

    /*----------------------------------
      FILTER SLOTS
    ----------------------------------*/

    return TIME_SLOTS.filter((slot) => {
      const slotTimeInMinutes = convertTimeToMinutes(slot.from);

      return slotTimeInMinutes >= minimumBookingTime;
    });
  };

  /*====================================
    AVAILABLE TIME SLOTS
  ====================================*/

  const availableTimeSlots = getAvailableTimeSlots(formData.appointment_date);
  const loadAvailableTimeSlots2 = async (selectedDate) => {
    if (!selectedDate) {
      setAvailableTimeSlots2([]);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(Cookies.get('user') || 'null');

      const loginUserId = user?.id;

      console.log('Login User ID:', loginUserId);
      const branchId = user?.branchId;
      //console.log(`${BASE_URL}/api/appointment-availability/slots/${branchId}/${selectedDate}`);
      const response = await fetch(
        `${BASE_URL}/api/appointment-availability/slots/${branchId}/${selectedDate}`,
        {
          method: 'GET',
          headers: {
            //Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();
      console.log('Time Slots Result:', result);
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load time slots.');
      }

      const formattedSlots = (result.slots || [])
        .filter((slot) => slot.available)
        .map((slot) => ({
          value: slot.value,
          label: slot.label,
          from: slot.time_from, // + " " + (slot.session == "MORNING" ? "AM" : "PM"),
          to: slot.time_to, // + " " + (slot.session == "MORNING" ? "AM" : "PM")
        }));
      console.log('Formatted Time Slots111:', formattedSlots);
      console.log('Available Time Slots222:', formattedSlots);

      setAvailableTimeSlots2(formattedSlots);
      console.log('availableTimeSlots2:', availableTimeSlots2);
    } catch (error) {
      console.error('Error loading time slots:', error);

      setAvailableTimeSlots2([]);
    }
  };
  /*====================================
    GET SELECTED TIME SLOT
  ====================================*/

  const getSelectedSlot = () => {
    return availableTimeSlots2.find((slot) => slot.label === formData.appointment_time);
  };

  //const appointment_fee = 100; // Set the appointment fee here
  //const [appointmentFee, setAppointmentFee] = useState(150); // Set the appointment fee here
  // APPOINTMENT FEE - DYNAMIC BASED ON APPOINTMENT TYPE

  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({});

  // ==========================================
  // KEYBOARD NAVIGATION
  // ==========================================

  const handleFormKeyDown = (e) => {
    // if (!formRef.current) return;

    // const focusableElements = Array.from(
    //   formRef.current.querySelectorAll(
    //     'input:not([type="radio"]):not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])'
    //   )
    // );

    // const currentIndex = focusableElements.indexOf(document.activeElement);

    // // DOWN ARROW - NEXT INPUT

    // if (e.key === 'ArrowDown') {
    //   e.preventDefault();

    //   if (currentIndex === -1) {
    //     focusableElements[0]?.focus();
    //     return;
    //   }

    //   const nextIndex = currentIndex < focusableElements.length - 1 ? currentIndex + 1 : 0;

    //   focusableElements[nextIndex]?.focus();
    // }

    // // UP ARROW - PREVIOUS INPUT

    // if (e.key === 'ArrowUp') {
    //   e.preventDefault();

    //   if (currentIndex === -1) {
    //     focusableElements[focusableElements.length - 1]?.focus();

    //     return;
    //   }

    //   const previousIndex = currentIndex > 0 ? currentIndex - 1 : focusableElements.length - 1;

    //   focusableElements[previousIndex]?.focus();
    // }

    // // ENTER - SUBMIT FORM

    // if (e.key === 'Enter') {
    //   if (e.target.tagName === 'TEXTAREA') {
    //     return;
    //   }

    //   e.preventDefault();

    //   formRef.current.requestSubmit();
    // }
  };

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    /*====================================
      MOBILE NUMBER
    ====================================*/

    if (name === 'whatsapp_number') {
      const numericValue = value.replace(/\D/g, '');

      setFormData((previousData) => ({
        ...previousData,

        whatsapp_number: numericValue.substring(0, 10),
      }));
    }
    /*====================================
      OTHER INPUTS
    ====================================*/
    else {
      setFormData((previousData) => ({
        ...previousData,

        [name]: value,

        ...(name === 'appointment_date' ? { appointment_time: '' } : {}),
      }));

      /*====================================
        DATE CHANGE

        RESET INVALID TIME
      ====================================*/
      if (name === 'appointment_date') {
        loadAvailableTimeSlots2(value);
      }
    }
    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  // ==========================================
  // PAYMENT CHANGE
  // ==========================================

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;

    const updatedData = {
      ...formData,
      [name]: value,
    };

    const cash = Number(updatedData.cash || 0);

    const upi = Number(updatedData.upi || 0);
    updatedData.cash = cash;
    updatedData.upi = upi;
    updatedData.total = cash + upi;

    const balance = updatedData.appointment_fee - updatedData.total;
    updatedData.balance = balance;

    setFormData(updatedData);

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  // ==========================================
  // FOCUS FIRST ERROR FIELD
  // ==========================================

  const focusFirstErrorField = (errors) => {
    const fieldOrder = [
      'name',
      'age',
      'gender',
      'whatsapp_number',
      //'address',
      //'problem',
      'appointmentType',
      'appointment_date',
      'appointment_time',
      'cash',
      'upi',
    ];

    for (const field of fieldOrder) {
      if (errors[field]) {
        const element = formRef.current?.querySelector(`[name="${field}"]`);

        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });

          setTimeout(() => {
            element.focus();
          }, 300);

          break;
        }
      }
    }
  };

  // ==========================================
  // VALIDATION
  // ==========================================
  //region validateForm and set error in setErrors
  const validateForm = () => {
    let newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.age.trim()) {
      newErrors.age = 'Age is required';
    }
    if (!formData.gender.trim()) {
      newErrors.gender = 'Gender is required';
    }
    if (!formData.whatsapp_number.trim()) {
      newErrors.whatsapp_number = 'Mobile number is required';
    } else if (formData.whatsapp_number.length !== 10) {
      newErrors.whatsapp_number = 'Mobile number must be 10 digits';
    }
    // if (!formData.address.trim()) {
    //   newErrors.address = 'Address is required';
    // }
    // if (!formData.problem.trim()) {
    //   newErrors.problem = 'Problem is required';
    // }
    if (!formData.appointmentType) {
      newErrors.appointmentType = 'Appointment Type is required';
    }
    if (formData.appointmentType === 'Standard') {
      if (!formData.appointment_date) {
        newErrors.appointment_date = 'Date is required';
      }
      if (!formData.appointment_time) {
        newErrors.appointment_time = 'Time Slot is required';
      }
    }
    if (formData.cash && isNaN(formData.cash)) {
      newErrors.cash = 'Only numbers allowed';
    }
    if (formData.upi && isNaN(formData.upi)) {
      newErrors.upi = 'Only numbers allowed';
    }
    console.log(newErrors);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      focusFirstErrorField(newErrors);
      return false;
    }

    return true;
  };
  //endregion validateForm and set error in setErrors
  // ==========================================
  // SUBMIT FORM
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;
    /*====================================
      GET SELECTED SLOT
    ====================================*/
    let selectedSlot;
    if (formData.appointmentType == 'Standard') {
      selectedSlot = getSelectedSlot();

      if (!selectedSlot) {
        setSuccess('❌ Please select a valid appointment time.');
        return;
      }
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');

      const user = localStorage.getItem('user');

      console.log('Token:', token);

      console.log('User:', user);

      console.log('JSON.parse(User):', JSON.parse(user));

      console.log('User?.branchid', JSON.parse(user)?.branchId);

      if (!token) {
        toast.error('Token not found. Please login again.');

        navigate('/login');

        return;
      }

      const appointmentData = {
        name: formData.name,

        age: Number(formData.age),

        gender: formData.gender,

        whatsapp_number: `+91${formData.whatsapp_number}`,

        // address: formData.address,

        // problem: formData.problem,

        appointment_type: formData.appointmentType,

        appointment_date:
          formData.appointmentType === 'Standard' ? formData.appointment_date : null,

        availableTimeSlot:
          formData.appointmentType === 'Standard' ? formData.appointment_time : null,

        appointment_time:
          formData.appointmentType === 'Standard'
            ? selectedSlot.from.split(':')[0] >= 12
              ? selectedSlot.from.split(':')[0] - 12 + ':' + selectedSlot.from.split(':')[1] + ' PM'
              : selectedSlot.from.split(':')[0] + ':' + selectedSlot.from.split(':')[1] + ' AM'
            : null,

        appointment_time_to:
          formData.appointmentType === 'Standard'
            ? selectedSlot.to.split(':')[0] >= 12
              ? selectedSlot.to.split(':')[0] - 12 + ':' + selectedSlot.to.split(':')[1] + ' PM'
              : selectedSlot.to.split(':')[0] + ':' + selectedSlot.to.split(':')[1] + ' AM'
            : null,

        branch_id: JSON.parse(user)?.branchId,

        appointment_fee: Number(formData.appointment_fee),

        cash: Number(formData.cash || 0),

        upi: Number(formData.upi || 0),

        total: Number(formData.total || 0),
      };

      console.log('Sending Data:', appointmentData);

      const response = await fetch(`${BASE_URL}/api/appointmentByClinic/createByClinic`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(appointmentData),
      });

      const data = await response.json();

      console.log('Status Code:', response.status);

      console.log('API Response:', data);

      // ==========================================
      // 401 ERROR
      // ==========================================

      if (response.status === 401) {
        localStorage.removeItem('token');

        localStorage.removeItem('user');

        toast.error('Session expired. Please login again.');

        navigate('/login');

        return;
      }

      // ==========================================
      // 403 ERROR
      // ==========================================

      if (response.status === 403) {
        toast.error(
          data.message ||
            'You do not have permission to add appointment. Please login with Clinic account.'
        );

        return;
      }

      // ==========================================
      // API ERROR
      // ==========================================

      if (!response.ok) {
        toast.error(data.message || data.error || 'Failed to save appointment');

        return;
      }

      toast.success('Appointment Saved Successfully!');

      // ==========================================
      // RESET FORM
      // ==========================================

      setFormData({
        name: '',
        age: '',
        gender: '',
        whatsapp_number: '',
        // address: '',
        // problem: '',
        appointmentType: 'Instant',
        appointment_date: '',
        appointment_time: '',
        appointment_fee: formData.appointment_fee,
        cash: '',
        upi: '',
        total: '',
      });

      setErrors({});
    } catch (error) {
      console.error('Add Appointment Error:', error);

      toast.info('Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // RETURN
  // ==========================================

  return (
    <>
      <div className="page-wrapper-addappointment">
        {/* FORM */}

        <div className="appointment-container-addappointment">
          <div className="appointment-card">
            <h2>Add Appointment</h2>

            <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
              {/* NAME */}

              <div className="form-group">
                <label>
                  {' '}
                  Name <span>*</span>{' '}
                </label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter Appointment Name"
                  value={formData.name}
                  onChange={handleChange}
                />

                {errors.name && <p className="error-text">{errors.name}</p>}
              </div>

              {/* AGE */}

              <div className="form-group">
                <label>
                  {' '}
                  Age <span>*</span>{' '}
                </label>

                <input
                  type="number"
                  name="age"
                  placeholder="Enter Age"
                  value={formData.age}
                  onChange={handleChange}
                />

                {errors.age && <p className="error-text">{errors.age}</p>}
              </div>

              {/* GENDER */}

              <div className="form-group">
                <label>
                  {' '}
                  Gender <span>*</span>{' '}
                </label>

                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value=""> Select Gender </option>

                  <option value="Male"> Male </option>

                  <option value="Female"> Female</option>

                  <option value="Other">Other </option>
                </select>

                {errors.gender && <p className="error-text">{errors.gender}</p>}
              </div>

              {/* MOBILE */}

              <div className="form-group">
                <label>
                  Mobile/WA Number <span>*</span>{' '}
                </label>

                <input
                  type="tel"
                  name="whatsapp_number"
                  placeholder="Enter Mobile Number"
                  maxLength="10"
                  value={formData.whatsapp_number}
                  onChange={handleChange}
                />

                {errors.mobile && <p className="error-text">{errors.mobile}</p>}
              </div>

              {/* ADDRESS */}

              {/* <div className="form-group full-width">
                <label>
                  {' '}
                  Address <span>*</span>{' '}
                </label>

                <textarea
                  name="address"
                  rows="3"
                  placeholder="Enter Address"
                  value={formData.address}
                  onChange={handleChange}
                />

                {errors.address && <p className="error-text">{errors.address}</p>}
              </div> */}

              {/* PROBLEM */}

              {/* <div className="form-group full-width">
                <label>
                  {' '}
                  Problem <span>*</span>
                </label>

                <textarea
                  name="problem"
                  rows="4"
                  placeholder="Describe Appointment Problem"
                  value={formData.problem}
                  onChange={handleChange}
                />

                {errors.problem && <p className="error-text">{errors.problem}</p>}
              </div> */}

              {/* APPOINTMENT TYPE */}

              <div className="form-group">
                <label>
                  {' '}
                  Appointment Type <span>*</span>{' '}
                </label>

                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="appointmentType"
                      value="Standard"
                      checked={formData.appointmentType === 'Standard'}
                      onChange={handleChange}
                    />
                    Standard
                  </label>

                  <label>
                    <input
                      type="radio"
                      name="appointmentType"
                      value="Instant"
                      checked={formData.appointmentType === 'Instant'}
                      onChange={handleChange}
                    />
                    Instant
                  </label>
                </div>

                {errors.appointmentType && <p className="error-text">{errors.appointmentType}</p>}
              </div>

              {/* STANDARD OPTIONS */}

              {formData.appointmentType === 'Standard' && (
                <>
                  {/* DATE */}

                  <div className="form-group">
                    <label>
                      Available Date <span>*</span>
                    </label>

                    <FaCalendarAlt />
                    <select
                      name="appointment_date"
                      value={formData.appointment_date}
                      onChange={handleChange}
                    >
                      <option value="">Select Appointment Date</option>
                      {dates1.map((date) => (
                        <option key={date.value} value={date.value} disabled={!date.isWorking}>
                          {date.label} ({date.dayName})
                          {!date.isWorking ? ` - ${date.reason || 'Clinic Closed'}` : ''}
                        </option>
                      ))}
                    </select>

                    {errors.appointment_date && (
                      <p className="error-text">{errors.appointment_date}</p>
                    )}
                  </div>

                  {/* TIME SLOT */}

                  <div className="form-group">
                    <label>
                      Available Time Slot <span>*</span>
                    </label>

                    <div className="appointment-input full-width">
                      <FaClock />

                      <select
                        name="appointment_time"
                        value={formData.appointment_time}
                        onChange={handleChange}
                      >
                        <option value="">
                          {availableTimeSlots2.length === 0
                            ? 'Time Slots Not Available For Selected Date'
                            : 'Select Available Time'}
                        </option>

                        {availableTimeSlots2.map((slot) => (
                          <option key={slot.value} value={slot.label}>
                            {slot.label}
                          </option>
                        ))}
                      </select>

                      {errors.appointment_time && (
                        <p className="error-text">{errors.appointment_time}</p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* ==========================================
                  PAYMENT SECTION
              ========================================== */}

              <div className="payment-section">
                <h3>Payment Details</h3>

                {/* AMOUNT - ONLY HEADING */}

                <div className="form-group">
                  <label>Appointment Fee Amount</label>
                  <label className="amount-label">₹ {formData.appointment_fee}</label>
                </div>

                {/* CASH */}

                <div className="form-group">
                  <label>Cash</label>

                  <input
                    type="number"
                    name="cash"
                    placeholder="Enter Cash Amount"
                    value={formData.cash}
                    onChange={handlePaymentChange}
                  />

                  {errors.cash && <p className="error-text">{errors.cash}</p>}
                </div>

                {/* UPI */}

                <div className="form-group">
                  <label>UPI</label>

                  <input
                    type="number"
                    name="upi"
                    placeholder="Enter UPI Amount"
                    value={formData.upi}
                    onChange={handlePaymentChange}
                  />

                  {errors.upi && <p className="error-text">{errors.upi}</p>}
                </div>

                {/* TOTAL */}

                <div className="form-group">
                  <label>Total</label>
                  <label className="amount-label" value={formData.total}>
                    {formData.total}
                  </label>
                </div>
                <label className="amount-label">
                  {formData.balance > 0
                    ? `Balance to be paid: ₹ ${formData.balance}`
                    : formData.balance < 0
                      ? `Excess amount paid: ₹ ${-formData.balance}`
                      : 'Payment complete'}
                </label>
              </div>

              {/* SUBMIT BUTTON */}

              <button
                type="submit"
                className="submit-btn"
                disabled={loading || formData.balance !== 0}
              >
                {loading ? 'Saving...' : 'Save Appointment'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

//export default AddAppointmentForm;
//endregion AddAppointmentForm Component
