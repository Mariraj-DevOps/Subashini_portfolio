// Candrix: the company Subashini founded. One place for its name, links and details.
import hallMain from '../assets/candrix/hall-main-screen-800.webp';
import hallSeats from '../assets/candrix/hall-seats-displays-800.webp';
import hallFront from '../assets/candrix/hall-front-800.webp';
import ceoPodium from '../assets/candrix/ceo-podium-800.webp';
import ceoInHall from '../assets/candrix/ceo-in-hall-800.webp';
import erpDash from '../assets/candrix/desktop-dashboard-800.webp';
import erpGps from '../assets/candrix/desktop-gps-attendance-800.webp';
import erpDaily from '../assets/candrix/desktop-daily-attendance-800.webp';
import bpHome from '../assets/candrix/desktop-home-dashboard-800.webp';
import bpStock from '../assets/candrix/desktop-materials-stock-800.webp';
import bpAi from '../assets/candrix/desktop-ai-assistant-800.webp';

export const CANDRIX_URL = 'https://www.candrix.org';
// the other founder, and the picture of our two characters together (Mari and Candy)
export const COFOUNDER = {
  name: 'Mariraj M',
  role: 'Co-Founder & COO, Candrix',
  url: 'https://mariraj.candrix.org/',
  portfolioLabel: 'See his portfolio',
};
export const FOUNDERS_PICTURE = '/founders-couple.webp';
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
  /** the short case: what was wrong, what we built, how it turned out (from the Candrix case studies) */
  story: { problem: string; built: string; result: string };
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
    story: {
      problem: 'Twenty-two people around a 32 ft table had to see every slide, hear every voice and run hybrid calls on Zoom and Teams, with a clean table and one simple control point.',
      built: 'A retractable microphone and display at every seat, ceiling speakers with echo cancellation, an auto-tracking camera, AV over IP and one iPad that runs the whole room.',
      result: 'Handed over 30 days after we walked into an empty hall. Every seat is equal, remote people hear clearly, and staff run it with one touch.',
    },
    images: [hallMain, hallSeats, hallFront, ceoPodium, ceoInHall],
    link: `${CANDRIX_URL}/work/voc-port-conference-hall`,
  },
  {
    title: 'GPS Attendance & Workforce ERP',
    category: 'ERP platform',
    year: '2026',
    description:
      'Site crews mark attendance from their phones with a verified GPS location. Managers see every site live, and wages, advances and reports follow from the same data.',
    delivered: ['Mobile app', 'Web dashboard', 'Geofencing', 'PDF and Excel reports'],
    story: {
      problem: 'Contractors with many crews on many sites had no reliable way to know who was actually on site, and every week’s wages meant hours of manual tallying.',
      built: 'Phone check-in inside a GPS geofence, a live view of every site for supervisors, and wages, advances and reports worked out from the same data.',
      result: 'One platform from the worker’s phone to the final payment report, with PDF and Excel exports instead of manual tallies.',
    },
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
    story: {
      problem: 'Site teams lose time and money when nobody knows what stock is on each site, what to buy next or how far the work has got.',
      built: 'Work planning, stock on every site, a buying plan that says what to order and when, and an AI assistant that answers with exact figures from the database.',
      result: 'The same five screens on a computer and a phone, branded for each company. Next: progress shown on a 3D model of the building.',
    },
    images: [bpHome, bpStock, bpAi],
    link: `${CANDRIX_URL}/work/buildpilot-ai-stock`,
  },
];
