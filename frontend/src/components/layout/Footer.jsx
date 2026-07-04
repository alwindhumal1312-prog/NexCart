import { Link } from 'react-router-dom';
import nexcartLogo from '../../assets/logo.png';
import { Mail, Phone, MapPin } from "lucide-react";
import {
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaGithub,
} from "react-icons/fa";

const NexCartLogo = () => (
  <img
    src={nexcartLogo}
    alt="NexCart Logo"
    className="h-28 w-auto object-contain block"
  />
);

const Footer = () => {
  const links = {
    Shop: [
      { label: 'All Products', path: '/products' },
      { label: 'Flash Deals', path: '/products?isFlashDeal=true' },
      { label: 'Best Sellers', path: '/products?isBestSeller=true' },
      { label: 'New Arrivals', path: '/products?isNewArrival=true' },
    ],
    Account: [
      { label: 'My Profile', path: '/profile' },
      { label: 'My Orders', path: '/orders' },
      { label: 'Wishlist', path: '/wishlist' },
      { label: 'Cart', path: '/cart' },
    ],
    Support: [
      { label: 'Help Center', path: '#' },
      { label: 'Returns', path: '#' },
      { label: 'Shipping Info', path: '#' },
      { label: 'Contact Us', path: '#' },
    ],
  };

  const socials = [
    { icon: <FaTwitter size={16} />, href: "#" },
    { icon: <FaInstagram size={16} />, href: "#" },
    { icon: <FaLinkedin size={16} />, href: "#" },
    { icon: <FaGithub size={16} />, href: "#" },
  ];

  return (
    <footer className="bg-dark-2 border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center">
              <NexCartLogo />
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              Your premium destination for the latest products at unbeatable prices. Shop smart, live better.
            </p>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Mail size={14} className="text-brand" />
              <span>support@nexcart.com</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Phone size={14} className="text-brand" />
              <span>+91 1800-NEXCART</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <MapPin size={14} className="text-brand" />
              <span>Mumbai, Maharashtra, India</span>
            </div>
            <div className="flex items-center gap-3 pt-2">
              {socials.map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-brand hover:border-brand/30 hover:bg-brand/5 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">{title}</h4>
              <ul className="space-y-2.5">
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.path}
                      className="text-sm text-gray-400 hover:text-brand transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} NexCart. All rights reserved. Built with ❤️ in India.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <a href="#" className="hover:text-brand transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-brand transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-brand transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
