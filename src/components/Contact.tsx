import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Mail, Phone, MapPin, Github, Linkedin, Instagram, Twitter, Send } from 'lucide-react';

const Contact: React.FC<{ currentSection: string; setCurrentSection?: (section: string) => void; locomotiveScroll?: any }> = ({ currentSection, setCurrentSection, locomotiveScroll }) => {
  const contactRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const previousSection = useRef<string>('projects');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // ✨ Animations
  useEffect(() => {
    const elements = [
      titleRef.current,
      infoRef.current,
      formRef.current,
      footerRef.current
    ].filter(Boolean);

    gsap.set(elements, { opacity: 0, y: 30 });

    if (currentSection === 'contact') {
      gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.2,
        ease: "sine.out",
        delay: previousSection.current === 'projects' ? 0.4 : 0.2
      });
    } else if (previousSection.current === 'contact') {
      gsap.to(elements, {
        opacity: 0,
        y: 30,
        duration: 0.6,
        stagger: 0.1,
        ease: "sine.in"
      });
    }

    previousSection.current = currentSection;
  }, [currentSection]);

  // Contact info
  const contactInfo = [
    {
      icon: <Mail className="w-5 h-5 text-pink-300" />,
      label: "Email",
      value: "cxndy.mee@gmail.com",
      href: "mailto:cxndy.mee@gmail.com"
    },
    {
      icon: <Phone className="w-5 h-5 text-purple-300" />,
      label: "Phone",
      value: "+91 8056576125",
      href: "tel:+91 8056576125"
    },
    {
      icon: <MapPin className="w-5 h-5 text-blue-300" />,
      label: "Location",
      value: "Tuticorin, TamilNadu, India",
      href: "#"
    }
  ];

  const socialLinks = [
    {
      icon: <Github className="w-5 h-5" />,
      href: "https://github.com/Gnana-Subashini",
      color: "hover:bg-gray-700 hover:text-white"
    },
    {
      icon: <Linkedin className="w-5 h-5" />,
      href: "https://www.linkedin.com/in/gnana-subashini-r",
      color: "hover:bg-blue-600 hover:text-white"
    },
    {
      icon: <Twitter className="w-5 h-5" />,
      href: "https://twitter.com",
      color: "hover:bg-blue-400 hover:text-white"
    },
    {
      icon: <Instagram className="w-5 h-5" />,
      href: "https://www.instagram.com/_zsubx_/",
      color: "hover:bg-pink-600 hover:text-white"
    },
    
  ];

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Validate
  const validateForm = () => {
    const { name, email, subject, message } = formData;
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setStatus("⚠️ Please fill in all fields.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("⚠️ Please enter a valid email address.");
      return false;
    }
    return true;
  };

  // ✅ FIXED: Use correct API endpoint for Vercel
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setStatus(null);

    try {
      // ✅ Use relative path for Vercel deployment
      const res = await fetch("/api/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setStatus("✅ Message sent successfully!");
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus(`❌ ${data.message}`);
      }
    } catch (err) {
      console.error("Error sending message:", err);
      setStatus("⚠️ Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      ref={contactRef}
      id="contact"
      className="min-h-screen py-20 snap-start"
    >
      <div className="container mx-auto px-6">
        {/* Title */}
        <div ref={titleRef} className="text-center mb-16" style={{ opacity: 0 }}>
          <h2 className="text-5xl text-white font-serif mb-4">
            Let's Connect
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-pink-400 to-purple-400 mx-auto mb-6 rounded-full" />
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            I'd love to hear about your project or just say hello!
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-16">
          {/* Contact Info */}
          <div ref={infoRef} className="space-y-8" style={{ opacity: 0 }}>
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold text-white mb-6 font-serif">
                Get in Touch
              </h3>
              {contactInfo.map((info, index) => (
                <a
                  key={index}
                  href={info.href}
                  className="flex items-center gap-4 p-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl hover:bg-white/10 transition-all duration-300 group"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                    {info.icon}
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">{info.label}</div>
                    <div className="text-white font-medium">{info.value}</div>
                  </div>
                </a>
              ))}
            </div>

            {/* Social */}
            <div className="space-y-4">
              <h4 className="text-white font-semibold font-serif">Follow Me</h4>
              <div className="flex gap-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-12 h-12 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl flex items-center justify-center text-gray-300 transition-all duration-300 hover:scale-110 ${social.color}`}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Form */}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8"
            style={{ opacity: 0 }}
          >
            <h3 className="text-2xl font-semibold text-white mb-6 font-serif">
              Send Message
            </h3>

            <div className="space-y-6">
              {/* Name + Email */}
              <div className="grid sm:grid-cols-2 gap-4">
                {['name', 'email'].map((field) => (
                  <div key={field} className="relative">
                    <input
                      type={field === 'email' ? 'email' : 'text'}
                      name={field}
                      value={formData[field as keyof typeof formData]}
                      onChange={handleInputChange}
                      className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-transparent focus:outline-none focus:border-pink-400 peer"
                      placeholder=" "
                      required
                    />
                    <label className="absolute left-4 top-3 text-gray-400 transition-all duration-300 pointer-events-none peer-focus:-translate-y-8 peer-focus:scale-75 peer-focus:text-pink-400 peer-[:not(:placeholder-shown)]:-translate-y-8 peer-[:not(:placeholder-shown)]:scale-75">
                      {field === 'name' ? 'Full Name' : 'Email Address'}
                    </label>
                  </div>
                ))}
              </div>

              {/* Subject */}
              <div className="relative">
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-transparent focus:outline-none focus:border-pink-400 peer"
                  placeholder=" "
                  required
                />
                <label className="absolute left-4 top-3 text-gray-400 transition-all duration-300 pointer-events-none peer-focus:-translate-y-8 peer-focus:scale-75 peer-focus:text-pink-400 peer-[:not(:placeholder-shown)]:-translate-y-8 peer-[:not(:placeholder-shown)]:scale-75">
                  Subject
                </label>
              </div>

              {/* Message */}
              <div className="relative">
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={5}
                  className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-transparent focus:outline-none focus:border-pink-400 resize-none peer"
                  placeholder=" "
                  required
                />
                <label className="absolute left-4 top-3 text-gray-400 transition-all duration-300 pointer-events-none peer-focus:-translate-y-8 peer-focus:scale-75 peer-focus:text-pink-400 peer-[:not(:placeholder-shown)]:-translate-y-8 peer-[:not(:placeholder-shown)]:scale-75">
                  Your Message
                </label>
              </div>

              {/* Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-500 text-white py-3 rounded-xl font-medium transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-pink-500/25 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={16} />
                    Send Message
                  </>
                )}
              </button>

              {/* Status */}
              {status && (
                <p className="text-center text-sm text-gray-300 mt-2">{status}</p>
              )}
            </div>
          </form>
        </div>

        {/* Footer */}
        <div
          ref={footerRef}
          className="mt-20 pt-8 border-t border-white/10 text-center"
          style={{ opacity: 0 }}
        >
          <p className="text-gray-400">
            © {new Date().getFullYear()} Subashini. Crafted with love and magic ✨
          </p>
        </div>
        
      </div>
    </div>
  );
};

export default Contact;