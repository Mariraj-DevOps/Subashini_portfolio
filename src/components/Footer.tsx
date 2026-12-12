import React from 'react';
import { Github, Linkedin, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { CANDRIX_URL } from '../data/company';

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

const SOCIAL = [
  { icon: Github, name: 'GitHub', href: 'https://github.com/Gnana-Subashini' },
  { icon: Linkedin, name: 'LinkedIn', href: 'https://www.linkedin.com/in/gnana-subashini-r' },
  { icon: Instagram, name: 'Instagram', href: 'https://www.instagram.com/_zsubx_/' },
];

/** Signature footer: her name, quick links, contact and the company mark. */
const Footer: React.FC<{ onNavigate: (id: string) => void }> = ({ onNavigate }) => (
  <footer className="relative z-10 border-t border-[#cba97c]/20 bg-night/80 pt-16 pb-10">
    <div className="max-w-6xl mx-auto px-6 sm:px-8">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-['Dancing_Script'] text-5xl gold-text leading-tight">Subashini</p>
          <p className="mt-2 text-xs uppercase tracking-[0.28em] text-haze">Founder &amp; CEO, Candrix</p>
          <p className="mt-5 max-w-sm text-haze leading-relaxed">
            Smart boardrooms, connected buildings and the software that runs them, led from first call to handover.
          </p>
        </div>

        <nav className="md:col-span-3" aria-label="Footer">
          <p className="eyebrow">Explore</p>
          <ul className="mt-5 space-y-3">
            {LINKS.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => onNavigate(l.id)} className="text-mist/90 transition-colors hover:text-[#e2c9a2]">
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="eyebrow">Reach me</p>
          <ul className="mt-5 space-y-3 text-mist/90">
            <li>
              <a href="mailto:subashinioffcl@gmail.com" className="inline-flex items-center gap-3 transition-colors hover:text-[#e2c9a2]">
                <Mail className="h-4 w-4 text-[#cba97c]" /> subashinioffcl@gmail.com
              </a>
            </li>
            <li>
              <a href="tel:+918056576125" className="inline-flex items-center gap-3 transition-colors hover:text-[#e2c9a2]">
                <Phone className="h-4 w-4 text-[#cba97c]" /> +91 80565 76125
              </a>
            </li>
            <li className="inline-flex items-center gap-3">
              <MapPin className="h-4 w-4 text-[#cba97c]" /> Tuticorin, Tamil Nadu, India
            </li>
          </ul>
          <div className="mt-6 flex gap-3">
            {SOCIAL.map(({ icon: Icon, name, href }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#cba97c]/35 text-mist transition-colors hover:border-[#e2c9a2] hover:text-[#e2c9a2]">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="gold-rule mt-14" aria-hidden="true"><i /></div>

      <div className="mt-8 flex flex-col items-center justify-between gap-5 text-xs text-haze sm:flex-row">
        <p>&copy; {new Date().getFullYear()} Gnana Subashini R. All rights reserved.</p>
        <a href={CANDRIX_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 opacity-90 transition-opacity hover:opacity-100">
          <span className="uppercase tracking-[0.24em]">A part of</span>
          <img src="/brand/candrix-wordmark-gold.svg" alt="Candrix" className="h-4 w-auto" loading="lazy" />
        </a>
      </div>
    </div>
  </footer>
);

export default Footer;
