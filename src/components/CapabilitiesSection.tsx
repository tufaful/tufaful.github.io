import React from 'react';
import { motion } from 'motion/react';
import { IS_DEFAULT_OWNER } from '../utils/githubOwner';

interface CapabilityItem {
  index: string;
  title: string;
  summary: string;
  tools: string;
}

const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01.',
    title: 'Offline-First Android',
    summary:
      'Resilient native mobile apps engineered to operate reliably without internet, complete with local-first storage and encrypted backups.',
    tools: 'Kotlin · Jetpack Compose · Room · AES-256',
  },
  {
    index: '02.',
    title: 'Retail ERP & POS',
    summary:
      'End-to-end store operations covering billing, inventory tracking, supplier purchases, cash management, and daily profit reporting.',
    tools: 'POS · Inventory · Ledgers · Reports',
  },
  {
    index: '03.',
    title: 'Accounting & Payroll',
    summary:
      'Structured double-entry bookkeeping, rental accounting, multi-currency budgets, biometric attendance, and Excel/PDF exports.',
    tools: 'Double-Entry · FaceNet · ZKTeco · XLSX',
  },
  {
    index: '04.',
    title: 'Full-Stack Web Systems',
    summary:
      'Fast, accessible web interfaces and business dashboards built with strong TypeScript foundations and clean maintainable architecture.',
    tools: 'React · TypeScript · Tailwind · SQLite',
  },
];

export const CapabilitiesSection: React.FC = () => {
  if (!IS_DEFAULT_OWNER) return null;

  return (
    <section
      id="capabilities"
      className="scroll-mt-20 border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
              Capabilities & Focus
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-[0.95rem] dark:text-zinc-400">
              Practical software designed around reliability, clear workflows, and zero-dependency daily operation.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 divide-y divide-zinc-200 border-y border-zinc-200 md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-zinc-800 dark:border-zinc-800">
          {CAPABILITIES.map((item, idx) => (
            <motion.div
              key={item.index}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className={`flex flex-col justify-between py-7 md:px-6 lg:py-8 ${
                idx === 0 ? 'lg:pl-0' : ''
              } ${idx === CAPABILITIES.length - 1 ? 'lg:pr-0' : ''} ${
                idx >= 2 ? 'md:border-t md:border-zinc-200 lg:border-t-0 dark:md:border-zinc-800' : ''
              } ${idx % 2 === 1 ? 'md:border-l md:border-zinc-200 lg:border-l-0 dark:md:border-zinc-800' : ''}`}
            >
              <div>
                <p className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                  {item.index}
                </p>
                <h3 className="font-display mt-3 text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.summary}
                </p>
              </div>
              <p className="font-mono mt-6 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                {item.tools}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
