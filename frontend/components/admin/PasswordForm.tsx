import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { api, errorText, Field, inputClass, Notice } from "./shared";

/** Lets the signed-in admin or super admin change their own password. */
export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [shown, setShown] = useState<string[]>([]);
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
      setShown([]);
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
      {[
        { label: "Current password", value: currentPassword, setValue: setCurrentPassword },
        { label: "New password", value: newPassword, setValue: setNewPassword },
        { label: "Confirm new password", value: confirmPassword, setValue: setConfirmPassword },
      ].map(({ label, value, setValue }) => {
        const visible = shown.includes(label);
        return (
          <div key={label}>
            <div className="relative">
              <Field label={label}>
                <input
                  type={visible ? "text" : "password"}
                  required
                  minLength={label === "New password" ? 10 : undefined}
                  autoComplete={label === "Current password" ? "current-password" : "new-password"}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className={`${inputClass} pr-11`}
                />
              </Field>
              <button
                type="button"
                aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
                onClick={() =>
                  setShown((prev) =>
                    visible ? prev.filter((item) => item !== label) : [...prev, label],
                  )
                }
                className="absolute bottom-0 right-0 grid h-9 w-10 place-items-center rounded-xl text-white/60 hover:text-white"
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {label === "New password" && (
              <span className="mt-1 block text-[11px] text-white/45">At least 10 characters.</span>
            )}
          </div>
        );
      })}
      <div className="flex flex-col gap-3 sm:col-span-3 sm:flex-row sm:items-center">
        <Button type="submit" variant="corporate" size="sm" disabled={saving}>
          {saving ? "Saving…" : "Save new password"}
        </Button>
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
      </div>
    </form>
  );
}
