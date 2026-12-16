import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  History,
  LockKeyhole,
  Menu,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

const features = [
  {
    icon: Wallet,
    title: "Digital Wallet",
    description:
      "Keep track of your wallet balance and manage your funds from one convenient dashboard.",
  },
  {
    icon: ArrowUpRight,
    title: "Easy Transfers",
    description:
      "Explore a simple transfer experience with clear transaction details and instant feedback.",
  },
  {
    icon: History,
    title: "Transaction History",
    description:
      "Keep an organized record of your transactions and easily review your account activity.",
  },
  {
    icon: ShieldCheck,
    title: "Account Security",
    description:
      "Explore account protection features including email verification and secure sessions.",
  },
  {
    icon: CreditCard,
    title: "Wallet Funding",
    description:
      "Experience wallet funding through the application's simulated payment environment.",
  },
  {
    icon: Smartphone,
    title: "Simple Experience",
    description:
      "Access your account and explore your wallet through a responsive, easy-to-use interface.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Sign up with your details and create your personal PayFlow account.",
  },
  {
    number: "02",
    title: "Verify your email",
    description:
      "Confirm your email address to activate your account and continue.",
  },
  {
    number: "03",
    title: "Explore PayFlow",
    description:
      "Access your dashboard, explore wallet features and try simulated transactions.",
  },
];

function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-[#101D2D]">
      {/* Navigation */}
      <header className="relative z-50 bg-[#101D2D]">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link
            to="/"
            className="flex items-center gap-3"
            onClick={closeMobileMenu}
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00D492] text-[#101D2D]">
              <Wallet size={24} strokeWidth={2.5} />
            </div>
            <span className="text-2xl font-bold tracking-tight text-white">
              PayFlow
            </span>
          </Link>

          <div className="hidden items-center gap-9 lg:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-300 transition hover:text-[#00D492]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-300 transition hover:text-[#00D492]"
            >
              How it works
            </a>
            <a
              href="#security"
              className="text-sm font-medium text-slate-300 transition hover:text-[#00D492]"
            >
              Security
            </a>
          </div>

          <div className="hidden items-center gap-5 lg:flex">
            <Link
              to="/login"
              className="text-sm font-semibold text-white transition hover:text-[#00D492]"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-[#00D492] px-5 py-3 text-sm font-bold text-[#101D2D] transition hover:bg-[#00bd82]"
            >
              Get Started
              <ArrowUpRight size={17} />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-white lg:hidden"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </nav>

        {/* Mobile navigation */}
        {mobileMenuOpen && (
          <div className="absolute left-0 right-0 top-20 border-t border-white/10 bg-[#101D2D] px-5 py-6 shadow-2xl lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-5">
              <a
                href="#features"
                onClick={closeMobileMenu}
                className="text-sm font-medium text-slate-300"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={closeMobileMenu}
                className="text-sm font-medium text-slate-300"
              >
                How it works
              </a>
              <a
                href="#security"
                onClick={closeMobileMenu}
                className="text-sm font-medium text-slate-300"
              >
                Security
              </a>

              <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="rounded-xl border border-white/15 px-5 py-3 text-center text-sm font-semibold text-white"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={closeMobileMenu}
                  className="rounded-xl bg-[#00D492] px-5 py-3 text-center text-sm font-bold text-[#101D2D]"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#101D2D]">
        <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#00D492]/10 blur-[120px]" />
        <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-cyan-400/10 blur-[120px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:px-10 lg:py-28">
          <div className="max-w-2xl">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#00D492]/20 bg-[#00D492]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#00D492]">
              <span className="h-2 w-2 rounded-full bg-[#00D492]" />A simpler
              way to explore digital payments
            </div>

            <h1 className="text-5xl font-bold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Your money.
              <br />
              Your control.
              <br />
              <span className="text-[#00D492]">Your future.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              Experience a simpler way to manage your digital wallet, explore
              transactions and take control of your payment experience with
              PayFlow.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#00D492] px-7 py-4 text-sm font-bold text-[#101D2D] shadow-lg shadow-[#00D492]/10 transition hover:-translate-y-1 hover:bg-[#00bd82]"
              >
                Create Your Account
                <ArrowUpRight size={19} />
              </Link>

              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/15 px-7 py-4 text-sm font-semibold text-white transition hover:border-[#00D492]/50 hover:bg-white/5"
              >
                Sign In
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#00D492]" />
                Easy account setup
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#00D492]" />
                Secure authentication
              </div>
            </div>
          </div>

          {/* Wallet preview */}
          <div className="relative mx-auto w-full max-w-lg lg:ml-auto">
            <div className="absolute -inset-5 rounded-[2rem] bg-[#00D492]/10 blur-3xl" />

            <div className="relative rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#193044] to-[#0E2D35] p-5 shadow-2xl shadow-black/30 sm:p-7">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00D492] text-[#101D2D]">
                    <Wallet size={22} />
                  </div>
                  <div>
                    <p className="font-semibold text-white">PayFlow Wallet</p>
                    <p className="text-xs text-slate-400">
                      Your personal wallet
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-[#00D492]/20 bg-[#00D492]/10 px-3 py-1.5 text-xs font-medium text-[#00D492]">
                  Preview
                </span>
              </div>

              <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6">
                <p className="text-sm text-slate-400">Available balance</p>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    ₦250,000
                  </span>
                  <span className="text-xl font-semibold text-slate-400">
                    .00
                  </span>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#00D492] p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101D2D]/10">
                      <ArrowUpRight size={19} className="text-[#101D2D]" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-[#101D2D]">
                      Send Money
                    </p>
                    <p className="mt-1 text-xs text-[#101D2D]/70">
                      Explore transfers
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                      <History size={19} className="text-[#00D492]" />
                    </div>
                    <p className="mt-3 text-sm font-bold text-white">
                      Activity
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      View transactions
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-semibold text-white">
                    Recent activity
                  </p>
                  <span className="text-xs text-[#00D492]">
                    Sample transactions
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00D492]/10">
                        <ArrowDown size={18} className="text-[#00D492]" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          Wallet funding
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Taofeek Hassan
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[#00D492]">
                      +₦25,000
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10">
                        <ArrowUpRight size={18} className="text-slate-300" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          Money transfer
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Olayemi Jacob
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-white">
                      -₦5,000
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-7 border-t border-white/10 pt-4 text-center text-[11px] leading-5 text-slate-500">
                Illustrative preview only. Balances and transactions shown are
                not real.
              </p>
            </div>

            <div className="absolute -bottom-20 -left hidden items-center gap-3 rounded-2xl border border-white/10 bg-[#193044] p-4 shadow-xl sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D492]/10">
                <ShieldCheck size={21} className="text-[#00D492]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Account protection
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Security-focused experience
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto flex max-w-7xl items-center gap-3 px-5 pb-8 text-xs text-slate-500 sm:px-8 lg:px-10">
          <span className="h-px w-8 bg-[#00D492]/50" />
          Scroll to explore
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-20 bg-white px-5 py-24 sm:px-8 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
              PayFlow Features
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#101D2D] sm:text-4xl lg:text-5xl">
              Everything you need.
              <br className="hidden sm:block" /> One simple experience.
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-500">
              Explore the tools and features designed to make managing your
              digital wallet straightforward and convenient.
            </p>
          </div>

          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-100 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#00D492]/40 hover:shadow-xl hover:shadow-[#101D2D]/5"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00D492]/10 text-[#0E8061] transition group-hover:bg-[#00D492] group-hover:text-[#101D2D]">
                    <Icon size={25} strokeWidth={1.8} />
                  </div>

                  <p className="mt-7 text-xs font-bold tracking-widest text-emerald-600">
                    0{index + 1}
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[#101D2D]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-20 bg-[#F5FAF8] px-5 py-24 sm:px-8 lg:px-10"
      >
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
                Getting Started
              </span>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#101D2D] sm:text-4xl lg:text-5xl">
                Getting started is
                <span className="text-[#00A875]"> simple.</span>
              </h2>
              <p className="mt-5 max-w-lg text-base leading-8 text-slate-500">
                Start exploring PayFlow in a few simple steps. Create an
                account, verify your email and discover the available wallet
                features.
              </p>

              <Link
                to="/register"
                className="mt-8 inline-flex items-center gap-3 rounded-xl bg-[#101D2D] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#0E2D35]"
              >
                Create Your Account
                <ArrowUpRight size={18} className="text-[#00D492]" />
              </Link>
            </div>

            <div className="space-y-5">
              {steps.map((step, index) => (
                <div
                  key={step.number}
                  className="flex gap-5 rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#00D492]/10 text-sm font-bold text-[#0E8061]">
                    {step.number}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#101D2D]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-slate-500">
                      {step.description}
                    </p>
                  </div>

                  {index === 0 && (
                    <ChevronRight
                      size={20}
                      className="ml-auto hidden shrink-0 text-[#00A875] sm:block"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Security */}
      <section
        id="security"
        className="scroll-mt-20 bg-white px-5 py-24 sm:px-8 lg:px-10"
      >
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-2 lg:items-center">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#101D2D] p-8 sm:p-12">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#00D492]/10 blur-3xl" />

            <div className="relative">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#00D492] text-[#101D2D]">
                <ShieldCheck size={32} />
              </div>

              <h3 className="mt-8 text-3xl font-bold text-white">
                Your account deserves protection.
              </h3>

              <p className="mt-5 text-sm leading-8 text-slate-400">
                PayFlow includes security-focused account features designed to
                protect access to your account and support a more secure
                experience.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="text-[#00D492]" />
                  <span className="text-sm text-slate-200">
                    Email verification
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="text-[#00D492]" />
                  <span className="text-sm text-slate-200">
                    Secure session management
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 size={19} className="text-[#00D492]" />
                  <span className="text-sm text-slate-200">
                    Password reset protection
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-600">
              Security Matters
            </span>
            <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[#101D2D] sm:text-4xl">
              Designed with account security in mind.
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-500">
              Explore an application that combines a straightforward user
              experience with account verification and session security
              features.
            </p>

            <div className="mt-8 rounded-2xl border border-[#00D492]/20 bg-[#F0FAF6] p-5">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00D492]/15 text-[#0E8061]">
                  <LockKeyhole size={21} />
                </div>
                <div>
                  <h3 className="font-bold text-[#101D2D]">
                    Built around responsible access
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-slate-500">
                    Account verification and session controls help demonstrate
                    how security can be incorporated into a digital wallet
                    application.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-[#0E2D35] px-5 py-24 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00D492] text-[#101D2D]">
            <Zap size={26} />
          </div>

          <h2 className="mt-7 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Ready to explore
            <span className="text-[#00D492]"> PayFlow?</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-300">
            Create an account and experience the features of a modern digital
            wallet application.
          </p>

          <Link
            to="/register"
            className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#00D492] px-8 py-4 text-sm font-bold text-[#101D2D] transition hover:-translate-y-1 hover:bg-[#00bd82]"
          >
            Get Started Today
            <ArrowUpRight size={19} />
          </Link>

          <p className="mt-5 text-xs text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#00D492] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#101D2D] px-5 pb-8 pt-14 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <Link to="/" className="flex w-fit items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00D492] text-[#101D2D]">
                  <Wallet size={22} />
                </div>
                <span className="text-xl font-bold text-white">PayFlow</span>
              </Link>

              <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
                A digital wallet demonstration application built to explore
                account management, wallet functionality and simulated
                transactions.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-white">Explore</h3>
              <div className="mt-5 flex flex-col gap-4 text-sm text-slate-400">
                <a href="#features" className="transition hover:text-[#00D492]">
                  Features
                </a>
                <a
                  href="#how-it-works"
                  className="transition hover:text-[#00D492]"
                >
                  How it works
                </a>
                <a href="#security" className="transition hover:text-[#00D492]">
                  Security
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-white">Account</h3>
              <div className="mt-5 flex flex-col gap-4 text-sm text-slate-400">
                <Link to="/login" className="transition hover:text-[#00D492]">
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="transition hover:text-[#00D492]"
                >
                  Create account
                </Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} PayFlow. All rights reserved.
            </p>

            <p className="max-w-xl text-xs leading-6 text-slate-500 sm:text-right">
              Demo application only. PayFlow does not process real-money
              payments. Wallet balances and transactions are simulated.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
