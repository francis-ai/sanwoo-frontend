import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../App.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const iconPaths = {
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  receipt: (
    <>
      <path d="M4 3h16v18l-3-2-3 2-3-2-3 2-4-2V3Z" />
      <path d="M8 8h8M8 12h5" />
    </>
  ),
  link: (
    <>
      <path d="M10 13a5 5 0 0 0 7.07 0l2-2A5 5 0 0 0 12 3.93l-1.14 1.14" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-2 2A5 5 0 0 0 12 20.07l1.14-1.14" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V5M4 19h17" />
      <path d="m7 15 4-4 3 2 6-7" />
    </>
  ),
};

function Icon({ name, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Button({ children, href, variant = "primary", className = "" }) {
  return (
    <a className={`button button--${variant} ${className}`} href={href}>
      {children}
    </a>
  );
}

function SectionHeading({ eyebrow, title, copy, align = "center" }) {
  return (
    <div className={`section-heading section-heading--${align}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {copy && <p className="section-heading__copy">{copy}</p>}
    </div>
  );
}

const features = [
  {
    icon: "receipt",
    title: "Invoices that look like you",
    copy: "Create clear, professional invoices with your business details, items, and due dates.",
  },
  {
    icon: "link",
    title: "One link to get paid",
    copy: "Share a payment link with your customer over WhatsApp, email, or wherever you talk.",
  },
  {
    icon: "bell",
    title: "Know when money lands",
    copy: "See payment status without chasing screenshots or checking multiple places.",
  },
  {
    icon: "chart",
    title: "A clearer view of business",
    copy: "Keep invoices, customers, and payment activity together in one simple dashboard.",
  },
];

function ProductSnapshot() {
  return (
    <div className="product-stage" aria-label="Sanwoo invoice and payment dashboard">
      <div className="stage-sun" />
      <div className="stage-dots" />
      <div className="invoice-card">
        <div className="invoice-card__top">
          <div className="mini-brand">
            <img className="mini-brand__mark" src="/sanwoo-mark.svg" alt="" />
            <span>Sanwoo</span>
          </div>
          <span className="invoice-label">INVOICE</span>
        </div>
        <div className="invoice-card__meta">
          <span>INVOICE NO.</span>
          <strong>SW-2048</strong>
        </div>
        <h3>Brand identity design</h3>
        <p className="invoice-card__to">Billed to <strong>Amara Okafor</strong></p>
        <div className="invoice-line">
          <span>Logo &amp; identity package</span>
          <strong>₦180,000</strong>
        </div>
        <div className="invoice-line invoice-line--muted">
          <span>Delivery</span>
          <strong>₦0</strong>
        </div>
        <div className="invoice-total">
          <span>Total due</span>
          <strong>₦180,000</strong>
        </div>
        <div className="invoice-pay">Pay invoice <Icon name="arrow" /></div>
        <div className="invoice-foot">Thank you for your business.</div>
      </div>
      <div className="payment-toast">
        <span className="payment-toast__icon"><Icon name="check" /></span>
        <span className="payment-toast__text">
          <strong>Payment received</strong>
          <small>₦180,000 · just now</small>
        </span>
        <span className="payment-toast__dot" />
      </div>
      <div className="stage-caption">
        <span className="stage-caption__dot" />
        One less thing to follow up
      </div>
    </div>
  );
}

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Sanwoo home">
        <img className="brand__mark" src="/sanwoo-mark.svg" alt="" />
        <span>sanwoo</span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#how-it-works">How it works</a>
        <a href="#features">Features</a>
        <a href="#about">Why Sanwoo</a>
      </nav>
      <div className="header-actions">
        <a className="header-signin" href="/login">Sign in</a>
        <Button href="/signup" variant="header">Create account <Icon name="arrow" /></Button>
      </div>
    </header>
  );
}

function LandingPage() {
  const pageRef = useRef(null);

  useEffect(() => {
    document.title = "Sanwoo — Invoices that get paid";
  }, []);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro
        .from(".hero-kicker", { autoAlpha: 0, y: 14, duration: 0.45 })
        .from(".hero h1", { autoAlpha: 0, y: 24, duration: 0.65 }, "-=0.2")
        .from(".hero-copy__body", { autoAlpha: 0, y: 15, duration: 0.5 }, "-=0.35")
        .from(".hero-actions > *", { autoAlpha: 0, y: 12, duration: 0.4, stagger: 0.1 }, "-=0.2")
        .from(".hero-proof", { autoAlpha: 0, y: 12, duration: 0.45 }, "-=0.15")
        .from(".invoice-card", { autoAlpha: 0, y: 34, rotateX: 8, rotateY: -5, transformPerspective: 900, duration: 0.9 }, "-=0.65")
        .from(".payment-toast", { autoAlpha: 0, y: 16, scale: 0.94, duration: 0.45 }, "-=0.35")
        .from(".stage-caption", { autoAlpha: 0, y: 10, duration: 0.35 }, "-=0.15");

      gsap.to(".stage-sun", { rotation: 360, duration: 70, repeat: -1, ease: "none" });
      gsap.to(".invoice-card", { y: -5, duration: 3.2, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 0.9 });
      gsap.to(".payment-toast", { y: -5, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 1.1 });
      gsap.from(".payment-strip > *", {
        autoAlpha: 0,
        y: 12,
        duration: 0.45,
        stagger: 0.1,
        scrollTrigger: { trigger: ".payment-strip", start: "top 88%" },
      });
      gsap.from(".step-card", {
        autoAlpha: 0,
        y: 25,
        duration: 0.55,
        stagger: 0.14,
        ease: "power2.out",
        scrollTrigger: { trigger: ".steps-grid", start: "top 82%" },
      });
      gsap.from(".features-intro, .feature-card", {
        autoAlpha: 0,
        y: 22,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: { trigger: ".features-layout", start: "top 82%" },
      });
      gsap.from(".about-panel", {
        autoAlpha: 0,
        y: 24,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: { trigger: ".about-panel", start: "top 84%" },
      });
    });

    return () => motion.revert();
  }, { scope: pageRef });

  return (
    <main id="top" ref={pageRef}>
      <div className="hero-wrap">
        <Header />
        <section className="hero content-width">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="kicker-star">✳</span>
              Made for the way business moves in Nigeria
            </div>
            <h1>Invoices that get paid. <span>Business that moves.</span></h1>
            <p className="hero-copy__body">
              Create an invoice, share a payment link, and know when you’ve been paid.
              Sanwoo makes getting paid feel like the easy part.
            </p>
            <div className="hero-actions">
              <Button href="#how-it-works">See how it works <Icon name="arrow" /></Button>
              <a className="text-link" href="#features">Explore the features <span>↓</span></a>
            </div>
            <div className="hero-proof">
              <span className="proof-mark" aria-hidden="true">✳</span>
              <p><strong>For the doers, makers, and small businesses</strong><br />building something of their own.</p>
            </div>
          </div>
          <ProductSnapshot />
        </section>
        <div className="hero-bottom">
          <div className="content-width hero-bottom__inner">
            <span>Less chasing, more doing.</span>
            <span className="hero-bottom__line" />
            <span>Invoices · Payments · Peace of mind</span>
          </div>
        </div>
      </div>

      <section className="payment-strip" aria-label="Payment methods">
        <p>Give customers a familiar way to pay</p>
        <div className="payment-methods">
          <span><i className="method-card">▰</i> Card</span>
          <span><i className="method-bank">⌂</i> Bank transfer</span>
          <span><i className="method-ussd">#</i> USSD</span>
        </div>
        <small>Payments are processed by a licensed payment provider.</small>
      </section>

      <section className="how-section section-pad" id="how-it-works">
        <div className="content-width">
          <SectionHeading
            eyebrow="A simpler way to get paid"
            title={<>From “I’ll send it later”<br />to <em>payment received.</em></>}
            copy="A straightforward flow for you and your customer. No awkward follow-ups required."
          />
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">01</span>
              <div className="step-illustration step-illustration--invoice">
                <div className="paper-icon"><Icon name="receipt" /></div>
                <span className="paper-line paper-line--long" />
                <span className="paper-line" />
                <span className="paper-line paper-line--short" />
              </div>
              <h3>Make an invoice</h3>
              <p>Add your services, price, and customer. You’re ready in a few taps.</p>
            </article>
            <article className="step-card">
              <span className="step-number">02</span>
              <div className="step-illustration step-illustration--share">
                <div className="share-link"><Icon name="link" /><span>sanwoo.ng/pay/…</span></div>
                <span className="share-orbit share-orbit--one">↗</span>
                <span className="share-orbit share-orbit--two">•••</span>
              </div>
              <h3>Send your link</h3>
              <p>Share it in the chat you already use with your customer.</p>
            </article>
            <article className="step-card">
              <span className="step-number">03</span>
              <div className="step-illustration step-illustration--paid">
                <span className="paid-check"><Icon name="check" /></span>
                <span className="paid-spark paid-spark--one">✳</span>
                <span className="paid-spark paid-spark--two">✦</span>
                <span className="paid-label">PAID</span>
              </div>
              <h3>Get on with your day</h3>
              <p>Payment status updates, so you can focus on the work that’s next.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="features-section section-pad" id="features">
        <div className="content-width features-layout">
          <div className="features-intro">
            <p className="eyebrow">Good business, less busywork</p>
            <h2>Small details.<br /><em>Big difference.</em></h2>
            <p>Running a business is already a lot. Sanwoo keeps the getting-paid part clear, tidy, and moving.</p>
            <a className="text-link text-link--dark" href="#about">A little more about Sanwoo <span>→</span></a>
          </div>
          <div className="feature-grid">
            {features.map((feature, index) => (
              <article className="feature-card" key={feature.title}>
                <span className={`feature-icon feature-icon--${index + 1}`}>
                  <Icon name={feature.icon} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-section section-pad" id="about">
        <div className="content-width about-panel">
          <img className="about-mark" src="/sanwoo-mark.svg" alt="" />
          <div className="about-copy">
            <p className="eyebrow">A better kind of business tool</p>
            <h2>Built for real work.<br /><em>Not more admin.</em></h2>
            <p>Sanwoo is being built for Nigerian small businesses and independent professionals who deserve a clearer, more reliable way to invoice and get paid.</p>
          </div>
          <div className="about-note">
            <span className="note-star">✳</span>
            <p>Your money goes directly to you through our licensed payment partners. Sanwoo does not hold customer funds.</p>
          </div>
        </div>
      </section>

      <footer className="site-footer" id="contact">
        <div className="content-width footer-main">
          <div className="footer-brand">
            <a className="brand brand--footer" href="#top">
              <img className="brand__mark" src="/sanwoo-mark.svg" alt="" />
              <span>sanwoo</span>
            </a>
            <p>Make getting paid<br />the easy part.</p>
          </div>
          <div className="footer-links">
            <a href="#how-it-works">How it works</a>
            <a href="#features">Features</a>
            <a href="#about">About Sanwoo</a>
          </div>
          <Button href="#top" variant="footer">Back to top <span>↑</span></Button>
        </div>
        <div className="content-width footer-bottom">
          <span>© {new Date().getFullYear()} Sanwoo</span>
          <span>Made for businesses on the move.</span>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
