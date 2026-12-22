import { Link } from "react-router";
import Instagram from "@mui/icons-material/Instagram";
import Facebook from "@mui/icons-material/Facebook";
import YouTube from "@mui/icons-material/YouTube";
import MailOutline from "@mui/icons-material/MailOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";

const SHOP_LINKS = [
  { label: "All Products", to: "/shop" },
  { label: "Best Offers", to: "/shop?sort=discount" },
  { label: "New Arrivals", to: "/shop?sort=newest" },
];

const HELP_LINKS = [
  { label: "My Orders", to: "/my-orders" },
  { label: "Cart", to: "/cart" },
  { label: "Contact Us", to: "/contact" },
];

const Footer = () => {
  return (
    <footer className="bg-maroon-dark font-body text-cream/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <p className="font-heading text-2xl font-bold text-cream">Ravi Incense Sticks</p>
          <p className="mt-3 text-sm leading-relaxed">
            Handpicked agarbatti, dhoop and pooja essentials that fill every home with calm
            and devotion.
          </p>
          <div className="mt-5 flex gap-2">
            {[
              { icon: <Instagram fontSize="small" />, label: "Instagram" },
              { icon: <Facebook fontSize="small" />, label: "Facebook" },
              { icon: <YouTube fontSize="small" />, label: "YouTube" },
            ].map((item) => (
              <a
                key={item.label}
                href="#"
                aria-label={item.label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 hover:border-saffron hover:text-saffron"
              >
                {item.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Shop */}
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-saffron">Shop</p>
          <ul className="space-y-2.5 text-sm">
            {SHOP_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Help */}
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-saffron">Help</p>
          <ul className="space-y-2.5 text-sm">
            {HELP_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className="hover:text-cream">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wider text-saffron">
            Get in touch
          </p>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2">
              <PlaceOutlined fontSize="small" className="mt-0.5 shrink-0" />
              XYZ, ABC Street, City, State, 123456
            </li>
            <li className="flex gap-2">
              <PhoneOutlined fontSize="small" className="shrink-0" />
              +91 8295152107
            </li>
            <li className="flex gap-2">
              <MailOutline fontSize="small" className="shrink-0" />
              ravinderyadav1610@gmail.com
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10 px-4 py-5 text-center text-xs text-cream/60">
        &copy; {new Date().getFullYear()} Ravi Incense Sticks. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
