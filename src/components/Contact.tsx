import React, { useRef, useState } from 'react';
import RevealHeading from './RevealHeading';
import { useBlurReveal } from '../hooks/useBlurReveal';
import { Send } from 'lucide-react';


const Contact: React.FC<{ currentSection: string; setCurrentSection?: (section: string) => void; locomotiveScroll?: any }> = () => {
  const contactRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);


  // Soft blur-in as each part comes onto the screen
  useBlurReveal(() => [titleRef.current, formRef.current]);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Validate
  const validateForm = () => {
    const { name, email, subject, message } = formData;
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setStatus({ tone: 'warn', text: 'Please fill in every field.' });
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({ tone: 'warn', text: 'That email address looks incomplete. Check it and try again.' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/send-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setStatus({ tone: 'ok', text: 'Message sent. I will reply to your email soon.' });
        setFormData({ name: '', email: '', subject: '', message: '' });
      } else {
        setStatus({ tone: 'warn', text: data.message || 'The message could not be sent. Please try again, or email me directly.' });
      }
    } catch (err) {
      console.error("Error sending message:", err);
      setStatus({ tone: 'warn', text: 'No connection. Check your internet and send again, or email me directly.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const field =
    'w-full bg-transparent border-0 border-b border-white/15 px-0 pt-2 pb-3 text-mist placeholder:text-haze/50 focus:outline-none focus:border-blush transition-colors';
  const label = 'block text-sm text-haze';

  return (
    <div ref={contactRef} id="contact" className="md:min-h-screen pt-24 md:pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-6 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-16 lg:gap-20">
          {/* left: say hello */}
          <div ref={titleRef} className="lg:col-span-6 lg:self-center">
            <p className="eyebrow mb-4">IV · Contact</p>
            <RevealHeading text="Let's work *together*" className="font-serif text-4xl sm:text-5xl md:text-6xl text-mist leading-[1.08]" />
            <div className="crest mt-5" aria-hidden="true"><img src="/brand/candrix-icon-reversed.svg" alt="" /></div>
            <p className="mt-5 max-w-md text-haze text-base md:text-lg leading-relaxed">
              Planning a boardroom, a building or a piece of software? Tell me about it and I will get back to you myself.
            </p>

          </div>

          {/* right: the form */}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-6 rounded-2xl bg-plum/70 backdrop-blur-md border border-white/[0.07] p-7 sm:p-10"
          >
            <h3 className="font-serif text-2xl text-mist">Send a message</h3>

            <div className="mt-8 space-y-8">
              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <label htmlFor="c-name" className={label}>Your name</label>
                  <input id="c-name" name="name" type="text" autoComplete="name" value={formData.name} onChange={handleInputChange} className={field} />
                </div>
                <div>
                  <label htmlFor="c-email" className={label}>Your email</label>
                  <input id="c-email" name="email" type="email" autoComplete="email" value={formData.email} onChange={handleInputChange} className={field} />
                </div>
              </div>
              <div>
                <label htmlFor="c-subject" className={label}>Subject</label>
                <input id="c-subject" name="subject" type="text" value={formData.subject} onChange={handleInputChange} className={field} />
              </div>
              <div>
                <label htmlFor="c-message" className={label}>Message</label>
                <textarea id="c-message" name="message" rows={4} value={formData.message} onChange={handleInputChange} className={`${field} resize-none`} />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-royal inline-flex items-center gap-2 rounded-full bg-blush px-7 py-3 text-sm font-medium text-night transition-colors hover:bg-[#f7bdd5] disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blush"
                >
                  {isSubmitting ? (
                    <span className="w-4 h-4 border-2 border-night/30 border-t-night rounded-full animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  {isSubmitting ? 'Sending' : 'Send message'}
                </button>
                {status && (
                  <p role="status" className={`text-sm ${status.tone === 'ok' ? 'text-star' : 'text-blush'}`}>
                    {status.text}
                  </p>
                )}
              </div>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default Contact;
