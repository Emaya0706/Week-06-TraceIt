import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  ArrowDown,
  MagnifyingGlass,
  MapPin,
  CheckCircle,
  HandHeart,
  FunnelSimple,
  X,
  CaretDown,
} from "@phosphor-icons/react";
import ItemCard from "../components/ItemCard";
import EmptyState from "../components/EmptyState";
import { useReports } from "../context/ReportContext";
import { categories } from "../data";
import useReveal from "../hooks/useReveal";

function Home() {
  const { reports, loading, error, retry } = useReports();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState("newest");
  const { ref, visible } = useReveal();
  const search = params.get("q") || "";
  const filter = params.get("type") || "";
  const category = params.get("category") || "";
  const onlyOpen = params.get("available") === "yes";

  function updateFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  // Filter a copy of the reports, so shared state remains unchanged.
  const filtered = reports.filter((item) => {
    const text = [item.title, item.location, item.description, item.category]
      .join(" ")
      .toLowerCase();
    return (
      text.includes(search.trim().toLowerCase()) &&
      (!filter || item.type === filter) &&
      (!category || item.category === category) &&
      (!onlyOpen || item.status !== "Claimed")
    );
  });
  filtered.sort((a, b) =>
    sort === "newest" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
  );

  const found = reports.filter((item) => item.type === "Found" && item.status !== "Claimed").length;
  const reunited = reports.filter((item) => item.status === "Claimed").length;

  return (
    <div className="shell home">
      <section className="hero">
        <div className="hero-content">
          <div className="hero-label">
            <MapPin size={16} weight="fill" /> The lost &amp; found network
          </div>
          <h1>
            Lost something?
            <br />
            <span>Let's find it.</span>
          </h1>
          <p>Reconnect with lost belongings, or help someone else get theirs back.</p>
          <div className="hero-actions">
            <Link className="button primary" to="/report?type=Lost">
              I lost an item <ArrowRight size={19} />
            </Link>
            <Link className="button secondary" to="/report?type=Found">
              I found an item <HandHeart size={20} />
            </Link>
          </div>
        </div>
        <div className="hero-photo">
          <img
            src={import.meta.env.BASE_URL + "images/hero.webp"}
            alt="A woman returning a lost wallet to a smiling man at a railway station"
            fetchPriority="high"
          />
        </div>
      </section>
      <div className="community-strip">
        <div>
          <span className="stat-number" key={reports.length}>{reports.length}</span>
          <span>Community reports</span>
        </div>
        <div>
          <span className="stat-number" key={found}>{found}</span>
          <span>Found items available</span>
        </div>
        <div>
          <span className="stat-number" key={reunited}>{reunited}</span>
          <span>Resolved reports</span>
        </div>
        <a href="#discover" onClick={(event) => { event.preventDefault(); document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" }); }} className="browse-link">
          Explore reports <ArrowDown size={18} />
        </a>
      </div>

      <section className="discover" id="discover">
        <div className="section-heading">
          <h2>Discover items</h2>
          <p>Search reports and see what your community has found.</p>
        </div>
        <div className="filter-panel">
          <div className="filter-top">
            <div className="search-field">
              <MagnifyingGlass size={22} />
              <input
                aria-label="Search items"
                placeholder="Search items, places, descriptions…"
                value={search}
                onChange={(e) => updateFilter("q", e.target.value)}
              />
              {search && (
                <button
                  className="icon-button"
                  onClick={() => updateFilter("q", "")}
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}
            </div>
            <div className="select-field">
              <FunnelSimple size={20} />
              <select
                aria-label="Category"
                value={category}
                onChange={(e) => updateFilter("category", e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <CaretDown size={16} />
            </div>
          </div>
          <div className="filter-bottom">
            <div className="tabs" aria-label="Report type">
              {["", "Lost", "Found"].map((type) => (
                <button
                  key={type}
                  aria-pressed={filter === type}
                  onClick={() => updateFilter("type", type)}
                >
                  {type ? type + " items" : "All items"}
                </button>
              ))}
            </div>
            <div className="filter-options">
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={onlyOpen}
                  onChange={(e) => updateFilter("available", e.target.checked ? "yes" : "")}
                />{" "}
                Available only
              </label>
              <select
                className="sort-select"
                aria-label="Sort reports"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>
        </div>
        <div className="result-line">
          <strong aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "report" : "reports"}
          </strong>
          {params.size > 0 && (
            <button className="text-button" onClick={() => setParams({})}>
              Clear filters
            </button>
          )}
        </div>
        {error && (
          <div className="notice" role="alert">
            {error}{" "}
            <button className="text-button" onClick={retry}>
              Try again
            </button>
          </div>
        )}
        <div className="item-grid">
          {filtered.map((item, index) => (
            <ItemCard
              key={item.id}
              item={item}
              index={index}
              from={"/" + (params.size ? "?" + params : "")}
            />
          ))}
          {loading &&
            [0, 1].map((index) => (
              <div
                key={"loading-" + index}
                className="skeleton-card"
                aria-label="Loading sample item"
              >
                <div />
                <span />
                <span />
              </div>
            ))}
        </div>
        {loading && (
          <p role="status" className="loading-text">
            Loading more sample reports…
          </p>
        )}
        {!filtered.length && !loading && (
          <EmptyState
            title="No matching items"
            message="Try searching a different item or location."
            action="Clear filters"
            onClick={() => setParams({})}
          />
        )}
      </section>
      <section ref={ref} className={"how-it-works" + (visible ? " revealed" : "")}>
        <div>
          <h2>
            Getting things
            <br />
            back where they belong.
          </h2>
          <p>Three simple steps to a happier ending.</p>
        </div>
        <div className="steps">
          <div>
            <span className="step-icon">
              <MapPin size={24} />
            </span>
            <div>
              <h3>Report</h3>
              <p>Share what happened, where and when.</p>
            </div>
          </div>
          <div>
            <span className="step-icon">
              <MagnifyingGlass size={24} />
            </span>
            <div>
              <h3>Find a match</h3>
              <p>Browse reports and share identifying details.</p>
            </div>
          </div>
          <div>
            <span className="step-icon">
              <CheckCircle size={24} />
            </span>
            <div>
              <h3>Reunite</h3>
              <p>The finder reviews the claim and coordinates a return.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
