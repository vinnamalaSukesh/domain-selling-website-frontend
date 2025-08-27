import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Checkout({ 
  amount, 
  onSuccess, 
  onFailure, 
  buttonText,
  buttonClassName = "px-4 py-2 bg-green-800 text-white rounded hover:bg-green-900",
  user = null,
  items = [],
  description = "Purchase",
  currency = "INR"
}) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => {
      const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
      if (existingScript) {
        document.body.removeChild(existingScript);
      }
    };
  }, []);

  const handlePayment = async () => {
    if (!amount || amount <= 0) {
      toast.error("Invalid amount");
      return;
    }

    setLoading(true);

    try {
      // Create order on backend
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          amount, 
          userId: user?.id,
          items 
        }), 
      });

      if (!res.ok) {
        const errorText = await res.text();
        console.error("API Response Error:", errorText);
        throw new Error(`Failed to create order: ${res.status} ${res.statusText}`);
      }

      let order;
      try {
        order = await res.json();
      } catch (jsonError) {
        console.error("Failed to parse JSON response:", jsonError);
        throw new Error('Invalid response from payment server');
      }

      if (!order || order.error) {
        throw new Error(order.error || 'Failed to create order');
      }

      // Razorpay options
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "YOUR_RAZORPAY_TEST_KEY_ID", // Replace with your test key
        amount: order.amount,
        currency: order.currency || "INR",
        name: "DomainBean",
        description: description,
        order_id: order.id,
        handler: async function (response) {
          console.log("Payment response:", response);
          
          // Verify payment on backend
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              })
            });

            const verifyData = await verifyRes.json();

            if (verifyData.success) {
              toast.success("Payment verified successfully!");
              console.log("Payment verified:", verifyData);
              
              // Call onSuccess callback if provided
              if (onSuccess) {
                onSuccess({
                  ...response,
                  verified: true,
                  verification: verifyData
                });
              }
            } else {
              toast.error("Payment verification failed. Please contact support.");
              console.error("Verification failed:", verifyData);
              
              if (onFailure) {
                onFailure("Payment verification failed");
              }
            }
          } catch (error) {
            console.error("Verification error:", error);
            toast.warning("Payment received but verification pending. Please contact support if needed.");
            
            // Still call success as payment was made
            if (onSuccess) {
              onSuccess({
                ...response,
                verified: false,
                verificationError: error.message
              });
            }
          }
        },
        prefill: {
          name: user?.name || user?.uname || "Guest User",
          email: user?.email || "user@example.com",
          contact: user?.phone || "9999999999",
        },
        theme: { 
          color: "#166534" 
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
            toast.info("Payment cancelled");
            if (onFailure) {
              onFailure("Payment cancelled by user");
            }
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        toast.error("Payment failed!");
        console.error("Payment failed:", response.error);
        if (onFailure) {
          onFailure(response.error);
        }
      });
      
      rzp.open();
    } catch (error) {
      console.error("Payment error:", error);
      toast.error(error.message || "Failed to initiate payment");
      if (onFailure) {
        onFailure(error);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = () => {
    if (currency === "INR") {
      return `₹${amount.toFixed(2)}`;
    }
    return `$${amount.toFixed(2)}`;
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading || !amount}
      className={buttonClassName}
    >
      {loading ? "Processing..." : (buttonText || `Pay ${formatAmount()}`)}
    </button>
  );
}
