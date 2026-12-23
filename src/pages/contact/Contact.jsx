import { useState } from "react";
import { motion } from "framer-motion";
import {
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SlidingArrowBox,
} from "../../components/icons/Icons";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const CONTACT_EMAIL =
  import.meta.env.VITE_CONTACT_EMAIL || "michael.o.joseph777@gmail.com";

function buildMailtoLink({ name, email, subject, message }) {
  const body = `From: ${name} <${email}>\n\n${message}`;
  const params = new URLSearchParams({
    subject: subject || "Portfolio contact",
    body,
  });
  return `mailto:${CONTACT_EMAIL}?${params.toString()}`;
}

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_EMAIL)}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          _subject: `[Portfolio] ${formData.subject}`,
          _replyto: formData.email,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(
          data.message || "Could not send message. Try email instead.",
        );
      }

      if (typeof data.success !== "undefined") {
        const ok =
          data.success === "true" ||
          data.success === true ||
          data.success === "True";
        if (!ok) {
          throw new Error(
            data.message || "Could not send message. Try email instead.",
          );
        }
      }

      setSubmitStatus("success");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setSubmitStatus(null), 8000);
    } catch (err) {
      setSubmitError(
        err.message ||
          "Network error. Opening your mail app — you can send the message manually.",
      );
      window.location.href = buildMailtoLink(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-container overflow-hidden">
      {/* Subtle bottom dusk ambient glow */}
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-[320px] w-[720px] -translate-x-1/2 rounded-full opacity-[0.06] blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, #c48b6e 0%, #9fa3fc 55%, transparent 75%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="mb-12 flex flex-col justify-between gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end"
        >
          <div>
            <span className="twilight-eyebrow">03 / Get In Touch</span>
            <h2 className="section-title mt-3">
              Let’s build something memorable
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-neutral-400">
            Have a product in mind, an engineering role, or a collaboration?
            Send a note below or reach out directly via email.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Left Column: Direct Contact Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-4 lg:col-span-2"
          >
            <div className="twilight-card p-6">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-neutral-300">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9fa3fc] shadow-[0_0_8px_rgba(159,163,252,0.9)]" />
                <span>Open to new opportunities</span>
              </div>

              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-sm text-[#c8cbff]">
                    <MailIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Email
                    </h3>
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="mt-1 block break-all text-sm text-neutral-200 transition hover:text-white"
                    >
                      {CONTACT_EMAIL}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-sm text-[#c8cbff]">
                    <PhoneIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Phone
                    </h3>
                    <a
                      href="tel:+2348063704557"
                      className="mt-1 block text-sm text-neutral-200 transition hover:text-white"
                    >
                      +234 806 370 4557
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-sm text-[#c8cbff]">
                    <MapPinIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                      Location
                    </h3>
                    <p className="mt-1 text-sm text-neutral-200">
                      Abuja, Nigeria (Remote worldwide)
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-6 border-t border-white/10 pt-5 text-xs leading-relaxed text-neutral-500">
                Prefer your own mail app?{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-neutral-300 underline underline-offset-4 transition hover:text-white"
                >
                  Open email client
                </a>
              </p>
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="twilight-card p-6 sm:p-8 lg:col-span-3"
          >
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
                  >
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Alex Rivera"
                    autoComplete="name"
                    className="twilight-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
                  >
                    Your Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="alex@company.com"
                    autoComplete="email"
                    className="twilight-input"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
                >
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="Product engineering / Freelance build"
                  className="twilight-input"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-xs font-medium uppercase tracking-wider text-neutral-400"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="5"
                  placeholder="Tell me about what you’re building..."
                  className="twilight-input resize-none"
                />
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="hero-cta-pill disabled:opacity-60"
                >
                  <span>{isSubmitting ? "Sending..." : "Send message"}</span>
                  <SlidingArrowBox />
                </button>
              </div>

              {submitStatus === "success" && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
                >
                  Thanks — your message was sent. Check your inbox if FormSubmit
                  asks for a one-time confirmation.
                </motion.div>
              )}

              {submitError && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200"
                >
                  {submitError}
                </motion.div>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
