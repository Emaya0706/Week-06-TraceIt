import { Check, Clock, Handshake, X } from "@phosphor-icons/react";

export default function ClaimProgress({ status }) {
  const pending = status === "Pending";
  const rejected = status === "Rejected";
  let lastLabel = "Decision";
  if (status === "Accepted") lastLabel = "Accepted";
  if (rejected) lastLabel = "Rejected";

  return (
    <ol className="claim-progress" aria-label={"Claim status: " + status}>
      <li className="claim-step done">
        <span className="claim-step-icon"><Check size={16} weight="bold" /></span>
        Submitted
      </li>
      <li className={"claim-step " + (pending ? "current" : "done")}>
        <span className="claim-step-icon">
          {pending ? <Clock size={17} /> : <Check size={16} weight="bold" />}
        </span>
        In review
      </li>
      <li className={"claim-step " + (pending ? "" : "current") + (rejected ? " rejected" : "")}>
        <span className="claim-step-icon" key={status}>
          {rejected ? <X size={16} weight="bold" /> : <Handshake size={17} />}
        </span>
        {lastLabel}
      </li>
    </ol>
  );
}
