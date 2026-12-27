import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  MagnifyingGlass,
  HandHeart,
  ShieldCheck,
  X,
} from "@phosphor-icons/react";
import { categories, recentDate } from "../data";
import { useReports } from "../context/ReportContext";
import Field from "../components/Field";
import { textRules } from "../validation";

import readPhoto from "../utils/readPhoto";

export default function ReportItem() {
  const { send } = useReports();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoLoading, setPhotoLoading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: { type: params.get("type") === "Found" ? "Found" : "Lost", date: recentDate() },
  });
  const type = useWatch({ control, name: "type" });

  async function choosePhoto(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      setPhotoError("Choose a JPG, PNG or WebP image under 10 MB.");
      return;
    }
    setPhotoLoading(true);
    setPhotoError("");
    try {
      setPhoto(await readPhoto(file));
    } catch {
      setPhotoError("That image could not be opened. Try a different file.");
    } finally {
      setPhotoLoading(false);
    }
  }

  function submit(values) {
    const item = {
      ...values,
      title: values.title.trim(),
      location: values.location.trim(),
      description: values.description.trim(),
      id: crypto.randomUUID(),
      photo,
    };
    send("ADD_REPORT", item);
    navigate("/items/" + item.id, { replace: true, state: { created: true } });
  }

  return (
    <div className="shell workspace">
      <Link to="/" className="back-link">
        <ArrowLeft size={18} /> Discover items
      </Link>
      <div className="page-heading">
        <h1>Report an item</h1>
        <p>A few clear details can help someone find their belongings.</p>
      </div>
      <div className="form-layout">
        <section className="panel form-panel">
          <form onSubmit={handleSubmit(submit)} noValidate>
            <fieldset>
              <legend>What happened?</legend>
              <div className="type-options">
                {["Lost", "Found"].map((value) => (
                  <label
                    className={"type-option " + (type === value ? "selected" : "")}
                    key={value}
                  >
                    <input type="radio" value={value} {...register("type", { required: true })} />
                    {value === "Lost" ? <MagnifyingGlass size={26} /> : <HandHeart size={26} />}
                    <span>
                      <strong>I {value.toLowerCase()} an item</strong>
                      <small>{value === "Lost" ? "Help me find it" : "Find its owner"}</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="form-grid">
              <Field label="Item name" error={errors.title}>
                <input
                  placeholder="Black leather wallet"
                  {...register("title", textRules(2, 70))}
                />
              </Field>
              <Field label="Category" error={errors.category}>
                <select {...register("category", { required: "Choose a category." })}>
                  <option value="">Select category</option>
                  {categories.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Location" error={errors.location}>
                <input placeholder="Chennai Central" {...register("location", textRules(2, 100))} />
              </Field>
              <Field label="Date" error={errors.date}>
                <input
                  type="date"
                  max={recentDate()}
                  {...register("date", {
                    required: "Select a date.",
                    validate: (value) =>
                      value <= recentDate() || "Choose today or an earlier date.",
                  })}
                />
              </Field>
            </div>
            <Field label="Description" error={errors.description}>
              <textarea
                rows={4}
                placeholder="Describe the item and where you last saw it…"
                {...register("description", textRules(10, 600))}
              />
            </Field>
            <div className="field">
              <span>Photo (optional)</span>
              {photo ? (
                <div className="upload-preview">
                  <img src={photo} alt="Selected report photo" />
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Remove photo"
                    onClick={() => setPhoto("")}
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <label className="upload-box">
                  <Camera size={25} />
                  <span>
                    {photoLoading ? "Preparing photo…" : "Choose an image"}
                    <small>JPG, PNG or WebP, up to 10 MB</small>
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Item photo"
                    onChange={choosePhoto}
                    disabled={photoLoading}
                  />
                </label>
              )}
              {photoError && (
                <small className="field-error" role="alert">
                  {photoError}
                </small>
              )}
            </div>
            <button className="button primary full" disabled={photoLoading}>
              Publish report <ArrowRight size={19} />
            </button>
          </form>
        </section>
        <aside className="tips panel">
          <ShieldCheck size={32} weight="duotone" />
          <h2>Make a safe report</h2>
          <p>Keep a distinctive detail private to verify the real owner.</p>
          <ul>
            <li>Use a clear location and date.</li>
            <li>Avoid sharing passwords, ID numbers or banking details.</li>
            <li>Arrange handovers in a safe public place.</li>
          </ul>
          <img src={import.meta.env.BASE_URL + "images/wallet.webp"} alt="A leather wallet" />
        </aside>
      </div>
    </div>
  );
}
