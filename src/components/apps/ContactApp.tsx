import React, { useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';
import { DEVELOPER_PROFILE } from '../../data/portfolioData';

interface ContactAppProps {
  layout: 'compact' | 'expanded';
}

const TOPICS = ['Advisory', 'Staff Engineering', 'Architecture Review'] as const;

export const ContactApp: React.FC<ContactAppProps> = ({ layout }) => {
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>('Advisory');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [sentMessages, setSentMessages] = useState<
    { id: string; topic: string; name: string; preview: string; time: string }[]
  >([]);
  const [error, setError] = useState('');

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please enter your name, email, and message.');
      return;
    }
    setError('');
    setSentMessages((prev) => [
      {
        id: `msg-${Date.now()}`,
        topic,
        name: name.trim(),
        preview: message.trim(),
        time: 'Just now',
      },
      ...prev,
    ]);
    setName('');
    setEmail('');
    setMessage('');
  };

  const isExpanded = layout === 'expanded';

  return (
    <div className="p-4 space-y-4">
      <div className={isExpanded ? 'grid grid-cols-12 gap-4 items-start' : 'space-y-4'}>
        {/* Direct Channels Column */}
        <div className={isExpanded ? 'col-span-5 space-y-3' : 'space-y-3'}>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-3.5 space-y-2.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Direct Email
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-code text-[12px] text-slate-900 dark:text-white truncate">
                {DEVELOPER_PROFILE.email}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-[11px] font-medium flex items-center gap-1 transition-colors shrink-0"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-white/10 text-[11.5px] text-slate-600 dark:text-slate-400">
              {DEVELOPER_PROFILE.location} · Typical response within 24 hours
            </div>
          </div>

          {sentMessages.length > 0 && (
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 space-y-2">
              <div className="text-[11.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                Dispatched Messages
              </div>
              {sentMessages.map((msg) => (
                <div key={msg.id} className="text-[11.5px] text-slate-700 dark:text-slate-200">
                  <div className="font-medium">
                    {msg.topic} · {msg.time}
                  </div>
                  <div className="opacity-80 truncate">{msg.preview}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Composer Form */}
        <form
          onSubmit={handleSubmit}
          className={`${
            isExpanded ? 'col-span-7' : ''
          } rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-4 space-y-3`}
        >
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/[0.06] overflow-x-auto">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  topic === t
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/30 text-[12.5px] text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/30 text-[12.5px] text-slate-900 dark:text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share project context, timeline, or engineering goals..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-black/30 text-[12.5px] text-slate-900 dark:text-white resize-none focus:outline-none focus:border-sky-500"
          />

          {error && <p className="text-[11.5px] text-rose-500">{error}</p>}

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Inquiry</span>
          </button>
        </form>
      </div>
    </div>
  );
};
