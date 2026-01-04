import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Twitter, Instagram, Github } from "lucide-react";

const Footer = () => {
  return (
    <footer className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-black text-gray-300">
      {/* Top Divider Glow */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand Section */}
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-wide">
            Doubt<span className="text-purple-400">Solve</span>
          </h2>
          <p className="mt-4 text-gray-400 leading-relaxed">
            Ask questions. Learn faster. Get expert-verified answers from a
            growing community of learners.
          </p>
        </div>

        {/* Navigation */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-5">
            Quick Links
          </h3>
          <ul className="space-y-3">
            {[
              { label: "Home", path: "/" },
              { label: "Your Problems", path: "/your-problems" },
              { label: "Solved Problems", path: "/solved-problems" },
            ].map((link) => (
              <li key={link.label}>
                <Link
                  to={link.path}
                  className="group inline-flex items-center gap-2 hover:text-purple-400 transition-all"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 opacity-0 group-hover:opacity-100 transition" />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Social */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-5">
            Connect With Us
          </h3>

          <div className="flex gap-4">
            {[
              { Icon: Facebook, color: "hover:text-blue-400" },
              { Icon: Twitter, color: "hover:text-sky-400" },
              { Icon: Instagram, color: "hover:text-pink-400" },
              { Icon: Github, color: "hover:text-gray-100" },
            ].map(({ Icon, color }, index) => (
              <a
                key={index}
                href="#"
                className={`p-3 rounded-full bg-gray-800 hover:bg-gray-700 transition transform hover:-translate-y-1 ${color}`}
              >
                <Icon size={20} />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-gray-700 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} DoubtSolve. Built for learners, by learners.
      </div>
    </footer>
  );
};

export default Footer;
