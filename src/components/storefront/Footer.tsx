import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground mt-16">
      <div className="container-app py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="text-2xl font-extrabold mb-3"><span className="text-white">Apna</span><span className="text-primary">Store</span></div>
          <p className="text-sm text-white/70 mb-4">Pakistan's favourite store for creators. Quality gear, fast delivery.</p>
          <div className="flex gap-3">
            <a href="#" className="p-2 bg-white/10 rounded hover:bg-primary"><Facebook className="w-4 h-4"/></a>
            <a href="#" className="p-2 bg-white/10 rounded hover:bg-primary"><Instagram className="w-4 h-4"/></a>
            <a href="#" className="p-2 bg-white/10 rounded hover:bg-primary"><Youtube className="w-4 h-4"/></a>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/shop" className="hover:text-primary">All Products</Link></li>
            <li><Link to="/shop?filter=new" className="hover:text-primary">New Arrivals</Link></li>
            <li><Link to="/shop?filter=best" className="hover:text-primary">Best Sellers</Link></li>
            <li><Link to="/shop?filter=deals" className="hover:text-primary">Flash Deals</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Customer Service</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/track" className="hover:text-primary">Track Order</Link></li>
            <li><Link to="/account" className="hover:text-primary">My Account</Link></li>
            <li><Link to="/auth" className="hover:text-primary">Sign In</Link></li>
            <li><a href="#" className="hover:text-primary">Returns Policy</a></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Contact</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li className="flex items-center gap-2"><Phone className="w-4 h-4"/> +92 300 1234567</li>
            <li className="flex items-center gap-2"><Mail className="w-4 h-4"/> support@apnastore.pk</li>
            <li className="flex items-center gap-2"><MapPin className="w-4 h-4"/> Karachi, Pakistan</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-app py-4 text-xs text-white/60 flex justify-between flex-col sm:flex-row gap-2">
          <span>© {new Date().getFullYear()} ApnaStore. All rights reserved.</span>
          <span>Cash on Delivery available across Pakistan</span>
        </div>
      </div>
    </footer>
  );
}
