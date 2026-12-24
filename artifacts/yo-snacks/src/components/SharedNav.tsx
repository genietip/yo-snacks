import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useShopifyCart } from "@/context/ShopifyCartContext";

const navLinks = [
  { name: "Our Story", href: "/ourstory" },
  { name: "Shop", href: "/shop" },
  { name: "Store Locator", href: "/store-locator" },
];

export default function SharedNav() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();
  const { cart } = useShopifyCart();

  return (
    <>
      <nav className="w-full z-40 border-b border-black/10 bg-white shrink-0">
        <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
            <img src="/yo-logo-transparent.png" alt="YO! Snacks" className="h-20 w-auto object-contain" />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-xs uppercase font-bold tracking-widest transition-colors ${
                  location === link.href ? "text-[#927000]" : "text-gray-700 hover:text-black"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/cart"
              aria-label={`Cart, ${cart?.totalQuantity ?? 0} items`}
              className={`relative flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                location === "/cart" ? "text-[#927000]" : "text-gray-700 hover:text-black"
              }`}
            >
              <ShoppingBag size={16} />
              Cart
              {!!cart?.totalQuantity && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFE000] px-1 text-[10px] text-black">
                  {cart.totalQuantity}
                </span>
              )}
            </Link>
          </div>

          <button className="md:hidden text-[#1A1A1A]" onClick={() => setIsOpen(true)}>
            <Menu size={24} />
          </button>
        </div>
      </nav>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white">
          <button className="absolute top-6 right-6 text-[#1A1A1A]" onClick={() => setIsOpen(false)}>
            <X size={32} />
          </button>
          <div className="flex flex-col items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-5xl font-display uppercase tracking-widest text-[#1A1A1A] hover:text-[#927000]"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/cart"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 text-3xl font-display uppercase tracking-widest text-[#1A1A1A] hover:text-[#927000]"
            >
              <ShoppingBag size={25} /> Cart ({cart?.totalQuantity ?? 0})
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
