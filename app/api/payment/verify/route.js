import crypto from "crypto";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

    // Get the secret from environment
    const key_secret = process.env.RAZOR_PAY_SECRET || process.env.RAZORPAY_KEY_SECRET;

    if (!key_secret) {
      throw new Error("Razorpay secret not configured");
    }

    // Verify the payment signature
    const text = razorpay_order_id + "|" + razorpay_payment_id;
    const generated_signature = crypto
      .createHmac("sha256", key_secret)
      .update(text)
      .digest("hex");

    const isAuthentic = generated_signature === razorpay_signature;

    if (isAuthentic) {
      // Payment is verified
      // TODO: Update your database here
      // - Mark domains as sold
      // - Update user's purchase history
      // - Send confirmation email etc.
      
      console.log("Payment verified successfully:", {
        order_id: razorpay_order_id,
        payment_id: razorpay_payment_id
      });

      return NextResponse.json({
        success: true,
        message: "Payment verified successfully",
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id
      });
    } else {
      // Payment verification failed
      console.error("Payment verification failed - signature mismatch");
      
      return NextResponse.json(
        {
          success: false,
          message: "Payment verification failed"
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Payment verification error",
        error: error.message
      },
      { status: 500 }
    );
  }
}