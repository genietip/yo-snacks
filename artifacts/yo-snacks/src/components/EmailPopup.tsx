import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, Zap } from "lucide-react";

const STORAGE_KEY = "yo_email_popup_dismissed";

export default function EmailPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) return;
    const t = setTimeout(() => setVisible(true), 3500);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    setVisible(false);
    localStorage.setItem(STORAGE_KEY, "1");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Enter a valid email");
      return;
    }
    setError("");
    setSubmitted(true);
    localStorage.setItem(STORAGE_KEY, "1");
    setTimeout(() => setVisible(false), 2400);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 340, damping: 30 }}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[9999] w-[min(420px,calc(100vw-2rem))]"
          role="dialog"
          aria-label="Get early access"
        >
          <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-5 text-[#1A1A1A] shadow-2xl">
            {/* Yellow glow */}
            <div className="absolute -inset-px rounded-2xl pointer-events-none" style={{ boxShadow: "0 0 32px rgba(255,228,0,0.15)" }} />

            <button
              onClick={dismiss}
              className="absolute top-3 right-3 text-gray-500 transition-colors hover:text-black"
              aria-label="Close"
            >
              <X size={16} />
            </button>

            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-7 h-7 rounded-full bg-[#FFE000] flex items-center justify-center shrink-0">
                      <Zap size={13} className="text-black" fill="black" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#806300]">Drop Access</span>
                  </div>

                  <h3 className="text-xl font-display uppercase leading-tight mb-1">
                    Be First on the Drop List
                  </h3>
                  <p className="mb-4 text-xs leading-relaxed text-gray-600">
                    New flavors. Exclusive deals. You'll know before anyone else.
                  </p>

                  <form onSubmit={handleSubmit} className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(""); }}
                        placeholder="your@email.com"
                        className="w-full rounded-xl border border-black/10 bg-gray-50 px-4 py-2.5 text-sm text-black outline-none transition-colors placeholder:text-gray-500 focus:border-[#927000]"
                        autoComplete="email"
                      />
                      {error && <p className="text-[#FF4D4D] text-[10px] mt-1 ml-1">{error}</p>}
                    </div>
                    <button
                      type="submit"
                      className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#FFE000] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#1A1A1A] hover:text-white"
                    >
                      In <ArrowRight size={12} />
                    </button>
                  </form>

                  <p className="mt-2.5 text-center text-[10px] text-gray-600">No spam. Unsubscribe anytime.</p>
                </motion.div>
              ) : (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-2 text-center"
                >
                  <div className="text-3xl mb-2">🔥</div>
                  <h3 className="text-lg font-display uppercase text-[#806300]">You're on the list</h3>
                  <p className="mt-1 text-xs text-gray-600">First drops land in your inbox. Stay ready.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
