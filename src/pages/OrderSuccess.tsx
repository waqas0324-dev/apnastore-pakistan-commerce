import { useParams, Link } from "react-router-dom";
import StoreLayout from "@/components/storefront/StoreLayout";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OrderSuccess() {
  const { orderNumber } = useParams();
  return (
    <StoreLayout>
      <div className="container-app py-20 text-center max-w-md mx-auto">
        <CheckCircle2 className="w-20 h-20 mx-auto text-success mb-4"/>
        <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
        <p className="text-muted-foreground mb-4">Thank you for shopping at ApnaStore.</p>
        <div className="bg-muted rounded-lg p-4 mb-6">
          <div className="text-sm text-muted-foreground">Your order number</div>
          <div className="text-2xl font-bold text-primary">{orderNumber}</div>
        </div>
        <p className="text-sm text-muted-foreground mb-6">We'll contact you shortly to confirm. You can track your order anytime using the order number and your phone.</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Button asChild><Link to={`/track?order=${orderNumber}`}>Track Order</Link></Button>
          <Button asChild variant="outline"><Link to="/shop">Continue Shopping</Link></Button>
        </div>
      </div>
    </StoreLayout>
  );
}
