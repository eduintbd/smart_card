import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CreditCard, Sparkles, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const orderSchema = z.object({
  customerName: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().min(1, "Phone is required").max(20, "Phone must be less than 20 characters"),
  company: z.string().trim().min(1, "Company/Organization name is required").max(200, "Company name must be less than 200 characters"),
  quantity: z.number().min(1, "Minimum order is 1 card").max(10000, "Maximum order is 10,000 cards"),
});

type OrderFormData = z.infer<typeof orderSchema>;

const Order = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerName: "",
      email: "",
      phone: "",
      company: "",
      quantity: 1,
    },
  });

  const quantity = watch("quantity") || 0;
  const pricePerCard = quantity >= 50 ? 1000 : 1200;
  const totalPrice = quantity * pricePerCard;

  const onSubmit = async (data: OrderFormData) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("orders").insert({
        customer_name: data.customerName,
        email: data.email,
        phone: data.phone,
        company: data.company,
        quantity: data.quantity,
        price_per_card: pricePerCard,
        total_price: totalPrice,
      });

      if (error) throw error;

      // Send email notification (non-blocking)
      supabase.functions.invoke("send-order-notification", {
        body: {
          customerName: data.customerName,
          email: data.email,
          phone: data.phone,
          company: data.company,
          quantity: data.quantity,
          pricePerCard,
          totalPrice,
        },
      }).catch((emailError) => {
        console.error("Failed to send email notification:", emailError);
      });

      setIsSuccess(true);
      toast.success("Order placed successfully! We'll contact you soon.");
    } catch (error) {
      console.error("Error placing order:", error);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Order Placed Successfully!</h1>
          <p className="text-muted-foreground mb-6">
            Thank you for your order. Our team will contact you shortly to confirm the details.
          </p>
          <Link to="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-[var(--gradient-primary)] opacity-5" />
        <div className="container mx-auto px-4 relative">
          <div className="text-center max-w-3xl mx-auto animate-fade-in">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Premium NFC Technology
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Custom Smart <span className="text-primary">NFC Cards</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Elevate your networking with our premium smart NFC business cards. 
              Share your contact information, social profiles, and portfolio with a simple tap.
            </p>
          </div>
        </div>
      </section>

      {/* Order Form Section */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="bg-card rounded-2xl shadow-[var(--shadow-card)] border border-border p-6 md:p-8 animate-fade-in">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">Place Your Order</h2>
                  <p className="text-sm text-muted-foreground">Fill in the details below</p>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="customerName">Your Name *</Label>
                    <Input
                      id="customerName"
                      placeholder="John Doe"
                      {...register("customerName")}
                      className={errors.customerName ? "border-destructive" : ""}
                    />
                    {errors.customerName && (
                      <p className="text-sm text-destructive">{errors.customerName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="john@company.com"
                      {...register("email")}
                      className={errors.email ? "border-destructive" : ""}
                    />
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+880 1XXX-XXXXXX"
                      {...register("phone")}
                      className={errors.phone ? "border-destructive" : ""}
                    />
                    {errors.phone && (
                      <p className="text-sm text-destructive">{errors.phone.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="company">Company/Organization *</Label>
                    <Input
                      id="company"
                      placeholder="Your Company Name"
                      {...register("company")}
                      className={errors.company ? "border-destructive" : ""}
                    />
                    {errors.company && (
                      <p className="text-sm text-destructive">{errors.company.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Number of Cards *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min={1}
                    max={10000}
                    placeholder="10"
                    {...register("quantity", { valueAsNumber: true })}
                    className={errors.quantity ? "border-destructive" : ""}
                  />
                  {errors.quantity && (
                    <p className="text-sm text-destructive">{errors.quantity.message}</p>
                  )}
                </div>

                {/* Pricing Display */}
                <div className="bg-secondary/50 rounded-xl p-6 space-y-4">
                  <h3 className="font-semibold text-foreground">Order Summary</h3>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Quantity</span>
                      <span className="font-medium text-foreground">{quantity} cards</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Price per card</span>
                      <div className="text-right">
                        <span className="font-medium text-foreground">{pricePerCard.toLocaleString()} BDT</span>
                        {quantity >= 50 && (
                          <span className="block text-xs text-primary">Bulk discount applied!</span>
                        )}
                      </div>
                    </div>
                    {quantity < 50 && (
                      <p className="text-xs text-muted-foreground italic">
                        Order 50+ cards to get 1,000 BDT/card pricing
                      </p>
                    )}
                  </div>

                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-foreground">Total Price</span>
                      <span className="text-2xl font-bold text-primary">
                        {totalPrice.toLocaleString()} BDT
                      </span>
                    </div>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>
              </form>
            </div>

            {/* Additional Info */}
            <div className="mt-8 text-center text-sm text-muted-foreground">
              <p>
                Have questions? Contact us at{" "}
                <a href="mailto:support@nfccards.com" className="text-primary hover:underline">
                  support@nfccards.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Order;
