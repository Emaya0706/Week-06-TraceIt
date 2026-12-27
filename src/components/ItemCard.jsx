import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarBlank, MapPin } from "@phosphor-icons/react";
import { categoryImages, formatDate } from "../data";

export function Badge({ text }) {
  return <span key={text} className={"badge status-change " + text.toLowerCase().replace(" ", "-")}>{text}</span>;
}

export function ItemPhoto({ item }) {
  const name = item.image || categoryImages[item.category] || "notebook";
  const src = item.photo || import.meta.env.BASE_URL + "images/" + name + ".webp";
  return (
    <img
      className="item-photo"
      src={src}
      alt={item.photo ? item.title : "Illustrative image for " + item.category.toLowerCase()}
      loading="lazy"
    />
  );
}

export default function ItemCard({ item, from, index = 0 }) {
  return (
    <Link
      to={"/items/" + item.id}
      state={{ from }}
      className="item-card"
      style={{ "--delay": Math.min(index, 7) * 50 + "ms" }}
    >
      <div className="photo-frame">
        <ItemPhoto item={item} />
      </div>
      <div className="item-content">
        <div className="item-status">
          <Badge text={item.type} />
          {item.status !== "Open" && <Badge text={item.status} />}
          <span className="card-arrow">
            <ArrowUpRight size={20} weight="bold" />
          </span>
        </div>
        <h3>{item.title}</h3>
        <div className="metadata">
          <MapPin size={17} /> {item.location}
        </div>
        <div className="metadata">
          <CalendarBlank size={17} /> {formatDate(item.date)}
        </div>
      </div>
    </Link>
  );
}
