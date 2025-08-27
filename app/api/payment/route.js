import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    
    console.log("Payment request received:", { amount: body.amount, userId: body.userId });

    // Dynamic import to avoid server-side issues
    const Razorpay = (await import("razorpay")).default;
    
    // Use Razorpay credentials from environment variables
    const key_id = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZOR_PAY_SECRET || process.env.RAZORPAY_KEY_SECRET;
    
    if (!key_id || !key_secret) {
      throw new Error("Razorpay credentials not configured. Please check your .env file");
    }
    
    console.log("Initializing Razorpay with key_id:", key_id ? key_id.substring(0, 10) + "..." : "not set");
    
    const razorpay = new Razorpay({
      key_id: key_id,
      key_secret: key_secret,
    });

    const options = {
      amount: Math.round(body.amount * 100), // Razorpay expects amount in paise/cents
      currency: "INR", // Changed to INR as Razorpay test mode works better with INR
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: body.userId || "",
        itemCount: body.items ? body.items.length : 0
      }
    };

    console.log("Creating order with options:", options);

    const order = await razorpay.orders.create(options);
    
    console.log("Order created successfully:", order.id);
    
    return NextResponse.json(order);
  } catch (error) {
    console.error("Detailed Razorpay error:", {
      message: error.message,
      stack: error.stack,
      name: error.name,
      statusCode: error.statusCode,
      error: error.error
    });
    
    return NextResponse.json(
      { 
        error: error.message || "Failed to create order",
        details: error.error?.description || error.message
      },
      { status: 500 }
    );
  }
}