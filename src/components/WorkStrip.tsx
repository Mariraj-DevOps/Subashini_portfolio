import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { COMPANY_PROJECTS } from '../data/company';

// A slim line under the Hero: who our work was for, each linking to its case study on the Candrix site.
// Only the port is a named client; the two platforms are our own products, and are labelled so.
const ITEMS = [
  { tag: 'Client', who: 'V.O. Chidambaranar Port Authority', what: 'Conference hall, handed over in 30 days', link: COMPANY_PROJECTS[0].link },
  { tag: 'Our platform', who: 'Construction and solar site crews', what: 'GPS attendance and workforce ERP', link: COMPANY_PROJECTS[1].link },
  { tag: 'Our product', who: 'Construction companies', what: 'BuildPilot: AI stock and work progress', link: COMPANY_PROJECTS[2].link },
];

const WorkStrip = () => (
  <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 md:pb-16">
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="border-t border-white/10 pt-6 grid gap-5 md:grid-cols-[150px_repeat(3,minmax(0,1fr))] md:gap-8 items-start"
    >
      <p className="text-xs uppercase tracking-[0.2em] text-haze md:pt-1">Recent work</p>
      {ITEMS.map((it) => (
        <a key={it.who} href={it.link} target="_blank" rel="noopener noreferrer" className="group block">
          <span className="text-[11px] uppercase tracking-wider text-star">{it.tag}</span>
          <span className="mt-1 flex items-start gap-1.5 font-serif text-lg text-mist group-hover:text-blush transition-colors">
            {it.who}
            <ArrowUpRight size={15} className="mt-1 shrink-0 opacity-50 transition-all group-hover:opacity-100 group-hover:-translate-y-0.5" />
          </span>
          <span className="mt-1 block text-sm text-haze">{it.what}</span>
        </a>
      ))}
    </motion.div>
  </div>
);

export default WorkStrip;
