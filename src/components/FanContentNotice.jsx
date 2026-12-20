import React from "react";
import { Link } from "react-router-dom";

/* One-line fan content notice for the foot of every page.
   The full notice is on the Legal page. */
export default function FanContentNotice({ className = "" }) {
  return (
    <footer className={className}>
      Sathanius' Class Optimizer (2024-2026).{" "}
      Unofficial fan content, not approved or endorsed by Wizards of the Coast.{" "}
      <Link to="/legal" className="underline underline-offset-2 hover:opacity-80">
        Legal notice
      </Link>
    </footer>
  );
}
