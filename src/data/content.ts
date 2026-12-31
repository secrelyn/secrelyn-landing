export const REPO_URL = "https://github.com/secrelyn/secrelyn-landing";
export const META = {
  title: "Secrelyn — Coming soon",
  description: "A more private digital life. Be the first to know when Secrelyn becomes available.",
  imageAlt: "The Secrelyn lynx mark next to the words: Secrelyn, a password manager in development.",
};
export const NAV = [
  { href: "/privacy/", label: "Privacy" },
  { href: "/terms/", label: "Terms" },
  { href: "/support/", label: "Support" },
];
export const HERO = {
  first: "A more private",
  second: "digital life.",
  subtitle: "Be the first to know when Secrelyn becomes available.",
};
export const NOTICE = {
  privacy: {
    title: "Privacy notice",
    intro: "Early access updates",
    sections: [
      {
        title: "What you share",
        text: "Joining the waitlist is optional. We collect your email address, any platform choices you select, and your explicit consent to receive Secrelyn updates.",
      },
      {
        title: "How the request is handled",
        text: "Your request is sent to the shared Pyrlyn subscription service. Platform choices help us understand which platforms interest you. The form does not request passwords or vault data.",
      },
      {
        title: "Security verification",
        text: "When you choose to join, Cloudflare Turnstile verifies that the request is not automated. It may process technical information about your browser and connection. It is not loaded before you submit the valid form.",
      },
      {
        title: "About this notice",
        text: "This notice covers only the prelaunch waitlist. Full product privacy information will be made available before release.",
      },
    ],
  },
  terms: {
    title: "Early access information",
    intro: "Secrelyn is in development and has not been released.",
    sections: [
      {
        title: "Joining the waitlist",
        text: "Signing up indicates interest in receiving updates. It does not purchase a subscription, guarantee access, or promise a release date.",
      },
      {
        title: "Availability",
        text: "There are no downloads, announced prices, or product terms available on this site today.",
      },
      { title: "Product terms", text: "Full terms of use will be provided before the product is offered." },
    ],
  },
  support: {
    title: "How can we help?",
    intro: "Secrelyn is not available to download yet.",
    sections: [
      {
        title: "Early access",
        text: "You can register your interest on the waitlist. A successful request means it was received; it does not guarantee access.",
      },
      {
        title: "Product support",
        text: "There is no live support form or product support service on this prelaunch site. Do not share passwords, recovery codes, or vault contents.",
      },
      {
        title: "Website issues",
        text: "The public landing repository is available for reporting website issues. Do not include personal or sensitive information in a public report.",
      },
    ],
  },
};
