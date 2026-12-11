// Utility to get public image URLs correctly
export const getImageUrl = (path) => {
  // For Vite, we need to use absolute path from public folder
  return `/img/${path}`;
};

// Or import all images if you prefer
import profile from '../../public/img/heropic2.png';
import aboutpic from '../../public/img/aboutpic1.png';
import comingsoon from '../../public/img/comingsoon.jpg';
import zoomx from '../../public/img/zoomx.png';

export const images = {
  profile: profile,
  aboutpic: aboutpic,
  comingsoon: comingsoon,
  zoomx: zoomx
};