import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import logo from '../../assets/logo.svg';

const Footer = () => {
  return (
    <footer className="bg-obsidian-900 text-stone-300 mt-20 border-t border-obsidian-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logo} alt="AuraCart" className="w-8 h-8" />
              <span className="text-lg font-bold text-white">AuraCart</span>
            </Link>
            <p className="text-sm text-stone-400 leading-relaxed">
              Full-stack MERN Flagship E-Commerce Platform featuring JWT authentication,
              role-based access control, MongoDB persistence, and simulated test payments.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-brand-300 uppercase tracking-widest mb-3">
              Curated Collections
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/category/electronics" className="hover:text-white transition">
                  Electronics
                </Link>
              </li>
              <li>
                <Link to="/category/fashion-apparel" className="hover:text-white transition">
                  Fashion & Apparel
                </Link>
              </li>
              <li>
                <Link to="/category/home-living" className="hover:text-white transition">
                  Home & Living
                </Link>
              </li>
              <li>
                <Link to="/category/sports-fitness" className="hover:text-white transition">
                  Sports & Fitness
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-brand-300 uppercase tracking-widest mb-3">
              Account & Orders
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/cart" className="hover:text-white transition">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-white transition">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white transition">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  Profile & Addresses
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-brand-300 uppercase tracking-widest">
              Platform Guarantees
            </h4>
            <div className="flex items-center gap-2.5 text-sm text-stone-400">
              <Truck className="w-4 h-4 text-brand-400 shrink-0" />
              <span>Complimentary delivery above ₹1,500</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-stone-400">
              <ShieldCheck className="w-4 h-4 text-fuchsia-400 shrink-0" />
              <span>TEST PAYMENT sandbox — zero real card data</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-stone-400">
              <RefreshCw className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>Instant order cancellation & restock</span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-obsidian-700 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} AuraCart University Capstone Project. Crafted with React, Express & MongoDB.</p>
          <p>Demo environment — simulated test payment gateway enabled.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
