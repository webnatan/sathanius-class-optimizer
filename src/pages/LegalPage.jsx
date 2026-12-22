import React from "react";
import { useNavigate } from "react-router-dom";
import { BACKGROUNDS } from "../data_backgrounds.js";
import { CLASS_DATA } from "../data_classes.js";
import { ThemeToggle } from "../theme.jsx";

const POLICY_URL = "https://company.wizards.com/en/legal/fancontentpolicy";

/* Books the app draws on: the Player's Handbook, then every `source`
   named in the class and background data, so new books list themselves. */
const BOOKS = [
  "Player's Handbook (2024)",
  ...new Set(
    [
      ...CLASS_DATA.flatMap((c) => [c.source, ...c.subclasses.map((s) => s.source)]),
      ...Object.values(BACKGROUNDS).map((b) => b.source),
    ].filter(Boolean)
  ),
];

/* Full Fan Content Policy notice, linked from the footer of every page. */
export default function LegalPage() {
  const navigate = useNavigate();

  // Return to the page the visitor came from, or to the landing page.
  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/");
  };

  return (
    <div className="app-bg min-h-screen flex items-start justify-center p-4 sm:p-8 text-ink">
      <article className="w-full max-w-2xl p-6 sm:p-8 rounded-2xl border border-line bg-surface/90 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={goBack}
            className="text-sm text-muted hover:text-ink transition-colors"
          >
            ← Back
          </button>
          <ThemeToggle />
        </div>

        <h1 className="font-display text-3xl text-ink-strong">Legal notice</h1>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-accent">Fan content</h2>
          <p>
            Sathanius' Class Optimizer is unofficial Fan Content permitted under the{" "}
            <a
              href={POLICY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-accent"
            >
              Fan Content Policy
            </a>
            . Not approved/endorsed by Wizards. Portions of the materials used are
            property of Wizards of the Coast. ©Wizards of the Coast LLC.
          </p>
          <p>
            World of Warcraft, Warcraft and Blizzard Entertainment are trademarks or
            registered trademarks of Blizzard Entertainment, Inc. in the U.S. and/or
            other countries. This site is not affiliated with or endorsed by Blizzard
            Entertainment.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl text-accent">Sources</h2>
          <p>
            A free fan tool for the D&amp;D 2024 rules (5.5e). Class, subclass and
            background options are drawn from:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            {BOOKS.map((book) => (
              <li key={book}>{book}</li>
            ))}
          </ul>
          <p className="text-muted">
            The app lists names and ability choices only. Descriptions and notes
            are our own short summaries, not text from the books.
          </p>
        </section>
      </article>
    </div>
  );
}
