import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { api, errorText, Field, inputClass, Notice } from "./shared";

/** Lets the signed-in admin or super admin change their own password. */
export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setMessage({ tone: "error", text: "The new passwords do not match." });
      return;
    }
    setSaving(true);
    try {
      await api("/api/account/password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage({ tone: "ok", text: "Password changed and saved." });
    } catch (err) {
      setMessage({ tone: "error", text: errorText(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="grid max-w-3xl gap-4 rounded-2xl border border-white/10 bg-[#0d1020] p-5 sm:grid-cols-3"
    >
      <Field label="Current password">
        <input
          type="password"
          required
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="New password" hint="At least 10 characters.">
        <input
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Confirm new password">
        <input
          type="password"
          required
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className={inputClass}
        />
      </Field>
      <div className="flex flex-col gap-3 sm:col-span-3 sm:flex-row sm:items-center">
        <Button type="submit" variant="corporate" size="sm" disabled={saving}>
          {saving ? "Saving…" : "Save new password"}
        </Button>
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
      </div>
    </form>
  );
}
