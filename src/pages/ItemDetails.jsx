import { useForm } from "react-hook-form";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarBlank,
  MapPin,
  Tag,
  UserCircle,
  ShieldCheck,
  CheckCircle,
} from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import { useReports } from "../context/ReportContext";
import { formatDate } from "../data";
import { Badge, ItemPhoto } from "../components/ItemCard";
import Field from "../components/Field";
import { textRules } from "../validation";
import EmptyState from "../components/EmptyState";
import ClaimProgress from "../components/ClaimProgress";

function ClaimForm({ item }) {
  const { send } = useReports();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  function submit(values) {
    send("ADD_CLAIM", { reportId: item.id, message: values.message });
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate>
      <Field label="Describe your proof of ownership" error={errors.message}>
        <textarea
          rows={3}
          placeholder="Share a unique detail that only the owner would know."
          {...register("message", textRules(10, 500))}
        />
      </Field>
      <button className="button primary full">
        Submit claim <ArrowRight size={19} />
      </button>
    </form>
  );
}

function ClaimArea({ item }) {
  const { user, getUser } = useAuth();
  const existing = item.claims.find((claim) => claim.userId === user?.id);
  if (item.ownerId === user?.id)
    return (
      <>
        <h3>This is your report</h3>
        <p>Manage this listing and review received claims in My reports.</p>
        <Link className="button secondary" to="/my-reports">
          Manage my reports
        </Link>
      </>
    );
  if (item.type === "Lost" && item.status === "Claimed") {
    return (
      <>
        <h3>This item has been recovered</h3>
        <p>The reporter has marked this report as resolved.</p>
      </>
    );
  }
  if (item.type === "Lost")
    return (
      <>
        <h3>Someone is looking for this item</h3>
        <p>Found it? Create a found report with matching details.</p>
        <Link className="button secondary" to="/report?type=Found">
          Report a found item
        </Link>
      </>
    );
  if (existing)
    return (
      <div role="status">
        <div className="claim-result">
          <h3>Your claim</h3>
          <Badge text={existing.status} />
        </div>
        <ClaimProgress status={existing.status} />
        <p>{existing.message}</p>
        {existing.status === "Accepted" && (
          <p className="success">
            Contact the finder at {getUser(item.ownerId)?.email} to arrange the
            return.
          </p>
        )}
        <Link className="text-button" to="/my-reports?tab=claims">
          Track my claim <ArrowRight size={16} />
        </Link>
      </div>
    );
  if (item.status === "Claimed")
    return (
      <>
        <h3>This item has been claimed</h3>
        <p>The finder has accepted an ownership request.</p>
      </>
    );
  if (!user)
    return (
      <>
        <h3>Is this yours?</h3>
        <p>Sign in to submit an ownership claim.</p>
        <Link
          to="/login"
          state={{ from: "/items/" + item.id }}
          className="button primary"
        >
          Log in to claim <ArrowRight size={19} />
        </Link>
      </>
    );
  return (
    <>
      <h3>Think this belongs to you?</h3>
      <p>Give the finder a detail that helps verify your claim.</p>
      <ClaimForm item={item} />
    </>
  );
}

export default function ItemDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const { reports, loading } = useReports();
  const { getUser } = useAuth();
  const item = reports.find((report) => report.id === id);
  if (!item && loading)
    return (
      <div className="shell empty-state" role="status">
        Finding report…
      </div>
    );
  if (!item)
    return (
      <div className="shell">
        <EmptyState
          title="Report not found"
          message="This report is no longer available."
          to="/"
          action="Discover items"
        />
      </div>
    );

  return (
    <div className="shell workspace">
      <Link className="back-link" to={state?.from || "/"}>
        <ArrowLeft size={18} />{" "}
        {state?.from?.startsWith("/my-reports")
          ? "My reports"
          : "Discover items"}
      </Link>
      {state?.created && (
        <div className="success" role="status">
          <CheckCircle size={20} weight="fill" /> Report published successfully. It now appears on Discover.
        </div>
      )}
      <div className="detail-layout">
        <section>
          <div className="detail-photo">
            <ItemPhoto item={item} />
          </div>
          <p className="photo-caption">
            {item.photo
              ? "Photo uploaded by the reporter"
              : "Illustrative photo for this demo report"}
          </p>
        </section>
        <section className="detail-content">
          <div className="button-row">
            <Badge text={item.type} />
            <Badge text={item.status} />
          </div>
          <h1>{item.title}</h1>
          <div className="detail-metadata">
            <div>
              <MapPin size={23} />
              <span>
                <small>Location</small>
                {item.location}
              </span>
            </div>
            <div>
              <CalendarBlank size={23} />
              <span>
                <small>Lost / found date</small>
                {formatDate(item.date)}
              </span>
            </div>
            <div>
              <Tag size={23} />
              <span>
                <small>Category</small>
                {item.category}
              </span>
            </div>
            <div>
              <UserCircle size={24} />
              <span>
                <small>Reported by</small>
                {getUser(item.ownerId)?.name || "Community member"}
              </span>
            </div>
          </div>
          <h2>About this item</h2>
          <p className="description">{item.description}</p>
          <div className="claim-area panel">
            <ClaimArea item={item} />
          </div>
          <p className="safety-note">
            <ShieldCheck size={20} /> Keep sensitive details private and arrange
            a safe handover.
          </p>
        </section>
      </div>
    </div>
  );
}
