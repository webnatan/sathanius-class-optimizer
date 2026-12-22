import { useNavigate } from "react-router-dom";

/* Returns to the page the visitor came from, or to the landing page. */
export default function BackButton() {
  const navigate = useNavigate();
  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/");
  };
  return (
    <button
      onClick={goBack}
      className="text-sm text-muted hover:text-ink transition-colors"
    >
      ← Back
    </button>
  );
}
