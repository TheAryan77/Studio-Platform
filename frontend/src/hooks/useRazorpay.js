import { useState } from 'react';

const useRazorpay = () => {
  const [processing, setProcessing] = useState(false);

  const loadScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const initiatePayment = async (amount, classId, className, onSuccess) => {
    setProcessing(true);

    try {
      // Debug: Check if token exists
      const token = localStorage.getItem('token');
      if (!token) {
        alert('No authentication token found. Please login again.');
        setProcessing(false);
        return;
      }

      // Load Razorpay script
      const loaded = await loadScript();
      if (!loaded) {
        alert('Razorpay SDK failed to load. Please check your internet connection.');
        setProcessing(false);
        return;
      }

      // Create order
      const axios = await import('../api/axios').then(module => module.default);
      let orderData;
      try {
        const response = await axios.post('/payment/create-order', {
          amount,
          classId,
          className,
        });
        orderData = response.data;
      } catch (error) {
        console.error('Create order error:', error.response?.status, error.response?.data);
        if (error.response?.status === 401) {
          // Clear bad token and force re-login
          localStorage.removeItem('token');
          alert('Your session has expired. Please login again.');
          window.location.href = '/signin';
          return;
        }
        throw error;
      }

      const { orderId, amount: orderAmount, currency, keyId } = orderData.data;

      // Configure Razorpay options
      const options = {
        key: keyId,
        amount: orderAmount,
        currency: currency,
        name: 'DanceStudio',
        description: `Enrollment for ${className}`,
        order_id: orderId,
        handler: async function (response) {
          try {
            // Verify payment
            const API = await import('../api/axios').then(module => module.default);
            await API.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              classId,
            });

            // Call success callback
            if (onSuccess) {
              await onSuccess(response);
            }
          } catch (error) {
            alert('Payment verification failed. Please contact support.');
          } finally {
            setProcessing(false);
          }
        },
        prefill: {
          name: '',
          email: '',
          contact: '',
        },
        theme: {
          color: '#EC4899',
        },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error('Payment initiation failed:', error);
      alert(error.response?.data?.message || 'Failed to initiate payment');
      setProcessing(false);
    }
  };

  return { initiatePayment, processing };
};

export default useRazorpay;
