import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface OrderNotificationRequest {
  customerName: string;
  email: string;
  phone: string;
  company: string;
  quantity: number;
  pricePerCard: number;
  totalPrice: number;
}

// Team email address for internal notifications
const TEAM_EMAIL = "order@eduintbd.cloud";

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { customerName, email, phone, company, quantity, pricePerCard, totalPrice }: OrderNotificationRequest = await req.json();

    console.log("Sending order notification for:", { customerName, email, company, quantity });

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    let customerEmailSent = false;
    let teamEmailSent = false;

    // Send confirmation email to customer
    try {
      const customerEmailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "NFC Cards <onboarding@resend.dev>",
          to: [email],
          subject: "Order Confirmation - Custom Smart NFC Cards",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h1 style="color: #0d9488;">Thank you for your order, ${customerName}!</h1>
              <p>We have received your order for custom smart NFC cards. Here are your order details:</p>
              
              <div style="background-color: #f0fdfa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h2 style="color: #0d9488; margin-top: 0;">Order Summary</h2>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;"><strong>Company:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;">${company}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;"><strong>Quantity:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;">${quantity} cards</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;"><strong>Price per Card:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;">৳${pricePerCard.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>Total Price:</strong></td>
                    <td style="padding: 8px 0; font-size: 1.2em; color: #0d9488;"><strong>৳${totalPrice.toLocaleString()}</strong></td>
                  </tr>
                </table>
              </div>
              
              <p>Our team will contact you shortly at <strong>${phone}</strong> to confirm the order details and arrange delivery.</p>
              
              <p style="color: #666; font-size: 0.9em; margin-top: 30px;">
                If you have any questions, please don't hesitate to contact us.<br>
                Best regards,<br>
                The NFC Cards Team
              </p>
            </div>
          `,
        }),
      });

      const customerData = await customerEmailResponse.json();

      if (customerEmailResponse.ok) {
        customerEmailSent = true;
        console.log("Customer email sent successfully:", customerData);
      } else {
        console.warn("Could not send customer email (domain not verified):", customerData.message);
      }
    } catch (emailError) {
      console.warn("Customer email failed:", emailError);
    }

    // Send internal notification to team
    try {
      const teamEmailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "NFC Cards Orders <onboarding@resend.dev>",
          to: [TEAM_EMAIL],
          subject: `🆕 New Order: ${quantity} NFC Cards from ${company}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h1 style="color: #0d9488;">New Order Received!</h1>
              <p>A new order has been placed. Here are the details:</p>
              
              <div style="background-color: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                <h2 style="color: #92400e; margin-top: 0;">📋 Customer Information</h2>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;"><strong>Name:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;">${customerName}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;"><strong>Email:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;"><a href="mailto:${email}">${email}</a></td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;"><strong>Phone:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #fde68a;"><a href="tel:${phone}">${phone}</a></td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>Company:</strong></td>
                    <td style="padding: 8px 0;">${company}</td>
                  </tr>
                </table>
              </div>

              <div style="background-color: #f0fdfa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #0d9488;">
                <h2 style="color: #0d9488; margin-top: 0;">💳 Order Details</h2>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;"><strong>Quantity:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;">${quantity} cards</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;"><strong>Price per Card:</strong></td>
                    <td style="padding: 8px 0; border-bottom: 1px solid #ccfbf1;">৳${pricePerCard.toLocaleString()}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;"><strong>Total Price:</strong></td>
                    <td style="padding: 8px 0; font-size: 1.2em; color: #0d9488;"><strong>৳${totalPrice.toLocaleString()}</strong></td>
                  </tr>
                </table>
              </div>
              
              <p style="background-color: #dbeafe; padding: 15px; border-radius: 8px; color: #1e40af;">
                <strong>⏰ Action Required:</strong> Please contact the customer to confirm the order and arrange delivery.
              </p>
              
              <p style="color: #666; font-size: 0.9em; margin-top: 30px;">
                This is an automated notification from the NFC Cards ordering system.
              </p>
            </div>
          `,
        }),
      });

      const teamData = await teamEmailResponse.json();

      if (teamEmailResponse.ok) {
        teamEmailSent = true;
        console.log("Team notification email sent successfully:", teamData);
      } else {
        console.warn("Could not send team email (domain not verified):", teamData.message);
      }
    } catch (emailError) {
      console.warn("Team email failed:", emailError);
    }

    console.log("Email status - Customer:", customerEmailSent, "Team:", teamEmailSent);

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Order processed",
      emailsSent: { customer: customerEmailSent, team: teamEmailSent }
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-order-notification function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
