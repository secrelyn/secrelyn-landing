// All page copy that states a fact about the product. Rules for changing it: docs/Content.md.

export const REPO_URL = "https://github.com/secrelyn/secrelyn-landing";

export const META = {
  title: "Secrelyn: a password manager in development",
  description:
    "Secrelyn is a password manager in development. See what is planned and what is still open. There is nothing to download yet.",
  imageAlt: "The Secrelyn lynx mark next to the words: Secrelyn, a password manager in development.",
};

export const NAV = [
  { href: "/#planned", label: "Planned" },
  { href: "/#status", label: "Status" },
  { href: "/#questions", label: "Questions" },
];

/** A capability can only be called available together with a public page that shows it. */
export type Stage = { stage: "planned" } | { stage: "available"; evidence: `https://${string}` };

export type Capability = Stage & { title: string; text: string };

export const CAPABILITIES: Capability[] = [
  {
    stage: "planned",
    title: "Keep logins together",
    text: "Save usernames, passwords and web addresses as entries in one vault.",
  },
  {
    stage: "planned",
    title: "Make new passwords",
    text: "Generate a long random password for each account, so no two accounts share one.",
  },
  {
    stage: "planned",
    title: "Find an entry",
    text: "Search by name or address, then copy the part you need.",
  },
  {
    stage: "planned",
    title: "Lock the vault",
    text: "Close the vault when you step away and unlock it when you come back.",
  },
];

export const STATUS = [
  { label: "App", value: "In development, not released" },
  { label: "Download", value: "None" },
  { label: "Platforms", value: "Not announced" },
  { label: "Release date", value: "Not announced" },
  { label: "Price", value: "Not announced" },
  { label: "This page", value: "Prototype, the design is not final" },
];

export const QUESTIONS = [
  {
    question: "Can I try Secrelyn?",
    answer:
      "Not yet. There is no app, beta or web version to try. If you find a download that claims to be Secrelyn, it did not come from this page.",
  },
  {
    question: "How will it protect my passwords?",
    answer:
      "That is not described here yet, and this page makes no security promises. Details belong here once they can be checked against a released app.",
  },
  {
    question: "Can I sign up for updates?",
    answer:
      "No, there is no mailing list or waiting list. This page has no form and does not ask for your details.",
  },
  {
    question: "Does this page track me?",
    answer:
      "No. It sets no cookies and loads no analytics. If you switch between light and dark, that choice is saved in your browser.",
  },
];
