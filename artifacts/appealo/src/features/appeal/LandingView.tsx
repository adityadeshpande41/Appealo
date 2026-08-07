import { motion } from 'framer-motion';
import { ArrowRight, Check, ChevronRight, ClipboardCheck, FileCheck2, ShieldCheck, Sparkles } from 'lucide-react';
import { AppLogo } from '@/components/appealo/AppLogo';

export function LandingView({ onOpenWorkspace }: { onOpenWorkspace: () => void }) {
  const promise = [
    { icon: FileCheck2, title: 'Every fact stays traceable', body: 'Pull policy language, clinical evidence, and payer rationale into one reviewable record.' },
    { icon: ClipboardCheck, title: 'A clearer path to yes', body: 'See the criteria, gaps, and strongest rebuttal before your team starts drafting.' },
    { icon: ShieldCheck, title: 'Built for human review', body: 'Appealo organizes the work. Your clinical and coding experts make the final call.' },
  ];
  const criteria = ['Clinical indication documented', 'Family history supports testing', 'Prior testing reviewed', 'Specialist order verified', 'Policy window confirmed'];
  return (
    <main className="appealo-noise min-h-screen overflow-hidden bg-[#f5f9fc] text-[#17324a]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-7 lg:px-10">
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} data-testid="button-home-logo" className="focus-ring rounded-xl"><AppLogo /></button>
        <div className="hidden items-center gap-8 text-sm text-[#557188] md:flex"><a href="#how" data-testid="link-how-it-works" className="transition hover:text-[#176c7b]">How it works</a><a href="#safety" data-testid="link-safety" className="transition hover:text-[#176c7b]">Safety first</a><button type="button" onClick={onOpenWorkspace} data-testid="button-nav-workspace" className="font-semibold text-[#176c7b]">Open workspace <ArrowRight className="ml-1 inline" size={15} /></button></div>
        <button type="button" onClick={onOpenWorkspace} data-testid="button-mobile-workspace" className="rounded-full bg-[#183f5b] px-4 py-2 text-sm font-semibold text-white shadow-sm md:hidden">Workspace</button>
      </nav>
      <section className="relative mx-auto grid max-w-7xl gap-12 px-6 pb-20 pt-12 lg:grid-cols-[1fr_1.03fr] lg:items-center lg:px-10 lg:pb-32 lg:pt-20">
        <div className="relative z-10">
          <p className="mb-6 flex items-center gap-2 text-sm font-semibold uppercase tracking-[.16em] text-[#21808d]"><span className="size-2 rounded-full bg-[#d28c51]" /> Healthcare appeals, made reviewable</p>
          <h1 className="max-w-xl text-5xl font-semibold leading-[1.02] tracking-[-.055em] text-[#153650] sm:text-6xl">Turn a denial into a <span className="text-[#198391]">stronger case.</span></h1>
          <p className="mt-7 max-w-lg text-lg leading-8 text-[#5b7387]">Appealo brings payer policy, clinical evidence, and a defensible next step into one calm workspace.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4"><button type="button" onClick={onOpenWorkspace} data-testid="button-open-workspace" className="group flex items-center gap-3 rounded-full bg-[#196f7e] px-6 py-3.5 font-semibold text-white shadow-[0_12px_22px_rgba(25,111,126,.2)] transition hover:-translate-y-0.5">Review a sample case <ArrowRight size={18} className="transition group-hover:translate-x-1" /></button><span className="text-sm text-[#6d8496]">No account required</span></div>
          <div className="mt-11 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#dbe8ed] pt-5 text-sm text-[#60798c]"><span><strong className="text-[#183f5b]">5/5</strong> criteria mapped</span><span><strong className="text-[#183f5b]">0</strong> critical gaps</span><span><strong className="text-[#183f5b]">3</strong> sources reviewed</span></div>
        </div>
        <div className="relative min-h-[450px]">
          <div className="appealo-dots absolute -right-10 top-0 h-56 w-64 opacity-70" />
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }} className="relative mx-auto max-w-[500px] rounded-[28px] border border-white/80 bg-white/85 p-5 shadow-[0_0_0_1px_rgba(51,135,153,.13),0_22px_70px_rgba(29,81,110,.11)] backdrop-blur">
            <div className="flex items-center justify-between border-b border-[#e6eff2] pb-4"><div><p className="text-xs font-medium uppercase tracking-wider text-[#7a92a0]">Open appeal case</p><p className="mt-1 font-mono text-sm font-semibold text-[#183f5b]">AUTH-5540912</p></div><span className="rounded-full bg-[#e8f5f2] px-3 py-1 text-xs font-semibold text-[#238174]">Ready to review</span></div>
            <div className="py-5"><p className="text-2xl font-semibold tracking-tight">Whole Exome Sequencing — Trio</p><p className="mt-1 text-sm text-[#688093]">John Q. Doe · UnitedHealthcare</p></div>
            <div className="rounded-2xl bg-[#f1f7f8] p-4"><div className="mb-3 flex items-center justify-between text-sm"><span className="font-semibold">Coverage criteria</span><span className="font-mono text-xs text-[#238174]">5 / 5 met</span></div>{criteria.map((item, index) => <div key={item} className="flex items-center gap-2 border-t border-[#deebed] py-2.5 text-sm text-[#577184]"><Check size={15} className="text-[#279485]" />{item}<span className="ml-auto text-xs text-[#29907f]">{index === 4 ? 'Policy' : 'Source'}</span></div>)}</div>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#f0d9c3] bg-[#fffaf5] px-4 py-3 text-sm text-[#805c3f]"><span className="grid size-7 place-items-center rounded-full bg-[#f8dfc7] font-semibold text-[#a86d37]">!</span><span><strong>2 rebuttable denials</strong><br /><span className="text-xs">Appealo has organized the response path</span></span></div>
          </motion.div>
          <div className="absolute -bottom-2 -left-1 hidden w-56 rounded-2xl border border-[#d8e8ed] bg-white p-4 shadow-[0_18px_45px_rgba(29,81,110,.12)] sm:block"><p className="text-xs font-semibold uppercase tracking-wider text-[#7b94a4]">Source-backed</p><p className="mt-2 text-sm leading-5 text-[#405e72]">“The policy permits testing when results inform management…”</p><span className="mt-2 block text-xs text-[#198391]">Policy 2026T0589AA · p. 4</span></div>
        </div>
      </section>
      <section id="how" className="border-y border-[#e0ecef] bg-white/60 px-6 py-20 lg:px-10"><div className="mx-auto max-w-7xl"><p className="text-sm font-semibold uppercase tracking-[.16em] text-[#21808d]">A better review rhythm</p><h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-.04em] text-[#183f5b] sm:text-4xl">Less hunting. More clinical judgment.</h2><div className="mt-12 grid gap-5 md:grid-cols-3">{promise.map(({ icon: Icon, title, body }, index) => <motion.article initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .08 }} key={title} className="rounded-2xl border border-[#dbe9ed] bg-[#f8fbfc] p-6"><span className="grid size-11 place-items-center rounded-xl bg-[#e0f2f1] text-[#197f89]"><Icon size={21} /></span><h3 className="mt-5 font-semibold text-[#21445d]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#678092]">{body}</p></motion.article>)}</div></div></section>
      <section id="safety" className="mx-auto max-w-7xl px-6 py-16 lg:px-10"><div className="flex flex-col justify-between gap-8 rounded-3xl bg-[#183f5b] p-8 text-white sm:p-12 md:flex-row md:items-center"><div><p className="text-sm font-semibold uppercase tracking-[.16em] text-[#91d1ce]">A quiet guardrail</p><h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-[-.035em]">Review before submission. Every time.</h2><p className="mt-3 max-w-xl leading-7 text-[#bfd2dc]">Appealo surfaces reasoning and sources for your team to check. It never submits an appeal or replaces clinical expertise.</p></div><button type="button" onClick={onOpenWorkspace} data-testid="button-safety-workspace" className="flex shrink-0 items-center gap-2 self-start rounded-full bg-[#d7f0eb] px-5 py-3 text-sm font-semibold text-[#1d6974] md:self-center">See the workspace <ChevronRight size={17} /></button></div></section>
      <footer className="mx-auto flex max-w-7xl justify-between px-6 pb-8 text-xs text-[#78909e] lg:px-10"><span>© 2026 Appealo</span><span>Designed for thoughtful review</span></footer>
    </main>
  );
}