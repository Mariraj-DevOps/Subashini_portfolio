// Candrix: the company Subashini founded. One place for its name, links and details.
import hallMain from '../assets/candrix/hall-main-screen-800.webp';
import hallSeats from '../assets/candrix/hall-seats-displays-800.webp';
import hallFront from '../assets/candrix/hall-front-800.webp';
import erpDash from '../assets/candrix/desktop-dashboard-800.webp';
import erpGps from '../assets/candrix/desktop-gps-attendance-800.webp';
import erpDaily from '../assets/candrix/desktop-daily-attendance-800.webp';
import bpHome from '../assets/candrix/desktop-home-dashboard-800.webp';
import bpStock from '../assets/candrix/desktop-materials-stock-800.webp';
import bpAi from '../assets/candrix/desktop-ai-assistant-800.webp';

export const CANDRIX_URL = 'https://candrix-pvt-ltd.onrender.com';
export const COMPANY_PROFILE_PDF = '/candrix-company-profile.pdf';

export const COMPANY = {
  name: 'Candrix',
  tagline: 'Engineering smarter spaces',
  summary:
    'An engineering and technology company from Thoothukudi, Tamil Nadu. We design and build smart boardrooms and conference halls, the networks behind them, digital twins of buildings, and the web, mobile and ERP software that businesses run on.',
  facts: [
    ['Based in', 'Thoothukudi, Tamil Nadu'],
    ['Practices', '4, with 18 services'],
    ['Flagship', 'V.O.C. Port conference hall'],
  ] as [string, string][],
};

export interface CompanyProject {
  title: string;
  category: string;
  year: string;
  description: string;
  delivered: string[];
  images: string[];
  link: string;
}

export const COMPANY_PROJECTS: CompanyProject[] = [
  {
    title: 'Conference Hall, V.O. Chidambaranar Port Authority',
    category: 'Smart boardroom',
    year: '2026',
    description:
      'A hybrid-ready hall in Thoothukudi where every seat has its own motorised microphone and display, both folding into the table when the meeting ends. Designed, installed, programmed and handed over in one month.',
    delivered: ['AV over IP', 'DSP tuning', 'Video conferencing', 'Network'],
    images: [hallMain, hallSeats, hallFront],
    link: `${CANDRIX_URL}/work/voc-port-conference-hall`,
  },
  {
    title: 'GPS Attendance & Workforce ERP',
    category: 'ERP platform',
    year: '2026',
    description:
      'Site crews mark attendance from their phones with a verified GPS location. Managers see every site live, and wages, advances and reports follow from the same data.',
    delivered: ['Mobile app', 'Web dashboard', 'Geofencing', 'PDF and Excel reports'],
    images: [erpDash, erpGps, erpDaily],
    link: `${CANDRIX_URL}/work/geo-attendance-erp`,
  },
  {
    title: 'BuildPilot: AI Stock & Work Progress',
    category: 'AI product',
    year: '2026',
    description:
      'Plans construction work, tracks stock on every site and tells the team what to buy and when. An AI assistant answers with exact figures from the database.',
    delivered: ['AI assistant', 'Stock tracking', 'Buying plan', 'Work planning'],
    images: [bpHome, bpStock, bpAi],
    link: `${CANDRIX_URL}/work/buildpilot-ai-stock`,
  },
];
