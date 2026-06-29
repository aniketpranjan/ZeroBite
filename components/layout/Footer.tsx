import Link from "next/link";
import { Leaf, Mail, ExternalLink } from "lucide-react";

const footerLinks = {
  Platform: [
    { href: "/register?role=donor", label: "Join as Donor" },
    { href: "/register?role=ngo",   label: "Join as NGO" },
    { href: "/login",               label: "Sign In" },
  ],
  Company: [
    { href: "/#about",  label: "About Us" },
    { href: "/#impact", label: "Our Impact" },
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/#features",     label: "Features" },
  ],
  Support: [
    { href: "/contact", label: "Help Center" },
    { href: "/contact", label: "Contact Us" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms",   label: "Terms of Service" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-green-600 rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">
                Zero<span className="text-green-500">Bite</span>
              </span>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xs">
              Connecting food donors with NGOs to eliminate hunger and reduce
              food waste — one meal at a time.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[
                { href: "mailto:hello@zerobite.app", label: "Email us", Icon: Mail },
                { href: "/contact",                  label: "Contact",  Icon: ExternalLink },
                { href: "/terms",                    label: "Terms",    Icon: ExternalLink },
                { href: "/privacy",                  label: "Privacy",  Icon: ExternalLink },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 hover:bg-green-600 hover:text-white transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-green-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} ZeroBite. Built for HH305 Smart
            Surplus Food Redistribution Hackathon.
          </p>
          <p className="text-sm text-gray-500">
            Made with 💚 to fight food waste
          </p>
        </div>
      </div>
    </footer>
  );
}
