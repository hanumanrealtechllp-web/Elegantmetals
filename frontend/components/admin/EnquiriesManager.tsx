import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock,
  Layers3,
  Mail,
  Phone,
  Ruler,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { company } from "@/data/products";
import { api, errorText, Notice } from "./shared";

type EnquiryStatus = "New" | "In Review" | "Quoted";

export interface AdminEnquiry {
  id: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  product: string;
  size: string;
  quantity: string;
  message: string;
  createdAt: string;
  status: EnquiryStatus;
}

/** Enquiries are not website content, so changes here apply at once (no approval step). */
export function EnquiriesManager() {
  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [enquiryFilter, setEnquiryFilter] = useState<"All" | EnquiryStatus>("All");
  const [enquiryQuery, setEnquiryQuery] = useState("");
  const [selectedEnquiryId, setSelectedEnquiryId] = useState("");
  const [error, setError] = useState("");

  const fetchEnquiries = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (enquiryFilter !== "All") params.set("status", enquiryFilter);
      if (enquiryQuery.trim()) params.set("q", enquiryQuery.trim());
      const data = await api<AdminEnquiry[]>(`/api/enquiries?${params.toString()}`);
      setEnquiries(data);
      setSelectedEnquiryId((prev) => prev || data[0]?.id || "");
      setError("");
    } catch (err) {
      setError(errorText(err));
    }
  }, [enquiryFilter, enquiryQuery]);

  useEffect(() => {
    void fetchEnquiries();
  }, [fetchEnquiries]);

  const updateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    await api(`/api/enquiries/${encodeURIComponent(id)}`, { method: "PATCH", body: { status } });
    await fetchEnquiries();
  };

  const deleteEnquiry = async (id: string) => {
    if (!window.confirm(`Delete enquiry ${id}?`)) return;
    await api(`/api/enquiries/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (selectedEnquiryId === id) setSelectedEnquiryId("");
    await fetchEnquiries();
  };

  const selectedEnquiry = enquiries.find((e) => e.id === selectedEnquiryId) ?? enquiries[0] ?? null;

  return (
    <>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "New", "In Review", "Quoted"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setEnquiryFilter(status)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  enquiryFilter === status
                    ? "bg-brand-red text-white"
                    : "border border-white/15 bg-white/[0.04] text-white/70 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={enquiryQuery}
              onChange={(e) => setEnquiryQuery(e.target.value)}
              placeholder="Search company, name, product..."
              className="w-full rounded-xl border border-white/15 bg-white/[0.04] py-2 pl-9 pr-3 text-xs text-white placeholder:text-white/40 focus:border-brand-ember focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
          <div className="space-y-2.5">
            {enquiries.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#0d1020] p-6 text-center text-xs text-white/55">
                No enquiries match your current filter.
              </div>
            ) : (
              enquiries.map((item) => {
                const active = selectedEnquiry?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedEnquiryId(item.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-brand-red/60 bg-white/[0.08]"
                        : "border-white/10 bg-[#0d1020] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tabular-nums text-brand-ember">
                        {item.id} · {item.product}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          item.status === "New"
                            ? "bg-brand-red/25 text-brand-ember"
                            : item.status === "In Review"
                              ? "bg-amber-500/20 text-amber-300"
                              : "bg-emerald-500/20 text-emerald-300"
                        }`}
                      >
                        {item.status === "Quoted" ? (
                          <CheckCircle2 className="size-3" />
                        ) : (
                          <Clock className="size-3" />
                        )}
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-sm font-bold text-white">
                      {item.companyName}
                    </p>
                    <p className="mt-0.5 text-xs text-white/65">
                      {item.name} · {item.size} · {item.quantity}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {selectedEnquiry && (
            <div className="rounded-2xl border border-white/10 bg-[#0d1020] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-ember">
                    {selectedEnquiry.id} · Received {selectedEnquiry.createdAt}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    {selectedEnquiry.companyName}
                  </h3>
                  <p className="text-xs text-white/65">{selectedEnquiry.name}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["New", "In Review", "Quoted"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => void updateEnquiryStatus(selectedEnquiry.id, st)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        selectedEnquiry.status === st
                          ? "bg-brand-red text-white"
                          : "border border-white/15 bg-white/[0.04] text-white/65 hover:text-white"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label={`Delete enquiry ${selectedEnquiry.id}`}
                    onClick={() => void deleteEnquiry(selectedEnquiry.id)}
                    className="grid size-7 place-items-center rounded-lg border border-white/15 bg-white/[0.04] text-white/60 transition hover:border-brand-red hover:bg-brand-red/20 hover:text-white"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-white/45">
                    <Layers3 className="size-3" /> Product
                  </span>
                  <p className="mt-1 text-xs font-bold text-white">{selectedEnquiry.product}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-white/45">
                    <Ruler className="size-3" /> Size
                  </span>
                  <p className="mt-1 text-xs font-bold text-white">{selectedEnquiry.size}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase text-white/45">
                    <Building2 className="size-3" /> Qty
                  </span>
                  <p className="mt-1 text-xs font-bold text-white">{selectedEnquiry.quantity}</p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                  Requirement Notes
                </p>
                <p className="mt-1.5 text-xs leading-6 text-white/85">{selectedEnquiry.message}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button asChild variant="corporate" size="sm">
                  <a
                    href={`mailto:${selectedEnquiry.email}?subject=${encodeURIComponent(
                      `Re: ${selectedEnquiry.product} enquiry (${selectedEnquiry.id}) — ${company.name}`,
                    )}`}
                  >
                    <Mail className="size-3.5" /> Reply via Email
                  </a>
                </Button>
                {selectedEnquiry.phone && (
                  <Button asChild variant="hero" size="sm">
                    <a href={`tel:${selectedEnquiry.phone.replace(/\s+/g, "")}`}>
                      <Phone className="size-3.5" /> {selectedEnquiry.phone}
                    </a>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
