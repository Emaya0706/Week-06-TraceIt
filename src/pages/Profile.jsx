import { useState } from "react";
import { useForm } from "react-hook-form";
import { UserCircle, CheckCircle } from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import Field from "../components/Field";
import { textRules, emailRules } from "../validation";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    defaultValues: { name: user.name, email: user.email, city: user.city },
  });

  function submit(values) {
    const error = updateProfile(values);
    if (error) return setError("email", { message: error });
    setSaved(true);
  }

  return (
    <div className="shell workspace profile">
      <div className="page-heading">
        <h1>Your profile</h1>
        <p>Manage your community identity and contact details.</p>
      </div>
      <div className="panel profile-panel">
        <div className="profile-header">
          <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
          <div>
            <h2>{user.name}</h2>
            <p>@{user.username}</p>
          </div>
          <UserCircle size={32} />
        </div>
        <form onSubmit={handleSubmit(submit)} onChange={() => setSaved(false)} noValidate>
          <Field label="Full name" error={errors.name}>
            <input {...register("name", textRules(2, 60))} />
          </Field>
          <Field label="Email address" error={errors.email}>
            <input type="email" {...register("email", emailRules)} />
          </Field>
          <Field label="City (optional)" error={errors.city}>
            <input placeholder="Chennai" maxLength={80} {...register("city")} />
          </Field>
          <button className="button primary full">
            Save changes <CheckCircle size={20} />
          </button>
          {saved && (
            <p className="success" role="status">
              <CheckCircle size={20} weight="fill" /> Your profile has been updated.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
