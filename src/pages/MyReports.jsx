import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, CheckCircle, ClipboardText, HandHeart, Plus } from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import { useReports } from "../context/ReportContext";
import { Badge, ItemPhoto } from "../components/ItemCard";
import EmptyState from "../components/EmptyState";
import ClaimProgress from "../components/ClaimProgress";
import { formatDate } from "../data";

function ClaimRequest({ item, claim }) {
  const { getUser } = useAuth();
  const { send } = useReports();
  const claimant = getUser(claim.userId);
  function decide(decision) {
    send("DECIDE_CLAIM", { reportId: item.id, claimantId: claim.userId, decision });
  }

  return (
    <div className="request" key={claim.status}>
      <div className="request-heading">
        <strong>{claimant?.name || "Community member"}</strong>
        <Badge text={claim.status} />
      </div>
      <p>{claim.message}</p>
      {claim.status === "Pending" && (
        <div className="button-row">
          <button className="button primary compact" onClick={() => decide("Accepted")}>
            Accept claim
          </button>
          <button className="button secondary compact" onClick={() => decide("Rejected")}>
            Reject claim
          </button>
        </div>
      )}
      {claim.status === "Accepted" && (
        <p className="success">Contact {claimant?.email} to arrange the return.</p>
      )}
    </div>
  );
}

function ReportRecord({ item, claimsTab, userId }) {
  const { send } = useReports();
  const claim = item.claims.find((request) => request.userId === userId);
  const status = claimsTab ? claim.status : item.status;
  const from = claimsTab ? "/my-reports?tab=claims" : "/my-reports";

  function markRecovered() {
    send("MARK_RETURNED", { reportId: item.id });
  }

  return (
    <article className="report-record panel">
      <div className="record-top">
        <div className="record-image">
          <ItemPhoto item={item} />
        </div>
        <div className="record-summary">
          <div className="button-row">
            <Badge text={item.type} />
            <Badge text={status} />
          </div>
          <h3>
            <Link to={"/items/" + item.id} state={{ from }}>
              {item.title} <ArrowUpRight size={17} />
            </Link>
          </h3>
          <p>{item.location} · {formatDate(item.date)}</p>
        </div>
      </div>
      {claimsTab && (
        <div className="request">
          <strong>Your ownership request</strong>
          <ClaimProgress status={claim.status} />
          <p>{claim.message}</p>
        </div>
      )}
      {!claimsTab && item.type === "Found" && (
        <div className="received">
          <h4>Received claims ({item.claims.length})</h4>
          {item.claims.length === 0 && <p>No claims yet. Check back for updates.</p>}
          {item.claims.map((request) => (
            <ClaimRequest key={request.userId} claim={request} item={item} />
          ))}
        </div>
      )}
      {!claimsTab && item.type === "Lost" && item.status === "Open" && (
        <button className="button secondary compact" onClick={markRecovered}>
          <CheckCircle size={18} /> Mark as recovered
        </button>
      )}
    </article>
  );
}

export default function MyReports() {
  const { user } = useAuth();
  const { reports } = useReports();
  const [params, setParams] = useSearchParams();
  const claimsTab = params.get("tab") === "claims";
  const mine = reports.filter((report) => report.ownerId === user.id);
  const claimed = reports.filter((report) =>
    report.claims.some((claim) => claim.userId === user.id),
  );
  const pending = mine.reduce(
    (count, report) => count + report.claims.filter((claim) => claim.status === "Pending").length,
    0,
  );
  const list = claimsTab ? claimed : mine;

  return (
    <div className="shell workspace dashboard">
      <div className="dashboard-heading">
        <div className="page-heading">
          <h1>My reports</h1>
          <p>Welcome, {user.name.split(" ")[0]}. Follow your reports and ownership requests.</p>
        </div>
        <Link className="button primary" to="/report">
          <Plus size={19} /> New report
        </Link>
      </div>
      <div className="dashboard-stats">
        <div>
          <ClipboardText size={26} />
          <strong>{mine.length}</strong>
          <span>My reports</span>
        </div>
        <div>
          <HandHeart size={26} />
          <strong>{pending}</strong>
          <span>Claims to review</span>
        </div>
        <div>
          <CheckCircle size={26} />
          <strong>{mine.filter((item) => item.status === "Claimed").length}</strong>
          <span>Resolved reports</span>
        </div>
      </div>
      <div className="dashboard-tabs tabs">
        <button aria-pressed={!claimsTab} onClick={() => setParams({})}>
          My items ({mine.length})
        </button>
        <button aria-pressed={claimsTab} onClick={() => setParams({ tab: "claims" })}>
          My claims ({claimed.length})
        </button>
      </div>
      {list.length === 0 && (
        <EmptyState
          title={claimsTab ? "You haven't submitted any claims" : "Your first report awaits"}
          message={
            claimsTab
              ? "Browse found items to see if anything belongs to you."
              : "Create a report and share details with the community."
          }
          to={claimsTab ? "/" : "/report"}
          action={claimsTab ? "Discover items" : "Report an item"}
        />
      )}
      <div className="report-list">
        {list.map((item) => (
          <ReportRecord key={item.id} item={item} claimsTab={claimsTab} userId={user.id} />
        ))}
      </div>
    </div>
  );
}
