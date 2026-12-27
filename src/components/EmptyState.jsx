import { Link } from "react-router-dom";
import { MagnifyingGlass } from "@phosphor-icons/react";

export default function EmptyState({ title, message, to, action, onClick }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <MagnifyingGlass size={32} />
      </span>
      <h2>{title}</h2>
      <p>{message}</p>
      {to && (
        <Link className="button primary" to={to}>
          {action}
        </Link>
      )}
      {onClick && (
        <button className="button secondary" onClick={onClick}>
          {action}
        </button>
      )}
    </div>
  );
}
