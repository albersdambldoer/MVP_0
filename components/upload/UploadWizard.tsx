"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DropZone } from "@/components/upload/DropZone";
import { ProgressBar } from "@/components/upload/ProgressBar";
import { StepIndicator } from "@/components/upload/StepIndicator";
import {
  CollectionAssignmentField,
  defaultCollectionAssignment,
  type CollectionAssignment,
} from "@/components/upload/CollectionAssignmentField";

const categories = [
  { id: "cat-rain", name: "Rain" },
  { id: "cat-fire", name: "Fireplace" },
  { id: "cat-walk", name: "City walks" },
];

type Meta = {
  title: string;
  category_id: string;
  city: string;
  country: string;
  description: string;
  consent: boolean;
  rawUrl?: string;
  collection: CollectionAssignment;
};

export function UploadWizard() {
  const [phase, setPhase] = useState<0 | 1 | 2 | 3>(0);
  const [file, setFile] = useState<File | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [meta, setMeta] = useState<Meta>({
    title: "",
    category_id: categories[0]?.id ?? "",
    city: "",
    country: "",
    description: "",
    consent: false,
    collection: defaultCollectionAssignment,
  });
  const [done, setDone] = useState(false);

  async function runUpload() {
    if (!file) return;
    setPhase(1);
    setUploadPct(0);
    const pres = await fetch("/api/upload/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type || "video/mp4",
      }),
    });
    if (!pres.ok) {
      setPhase(0);
      return;
    }
    const { uploadUrl, publicUrl } = (await pres.json()) as {
      uploadUrl: string;
      publicUrl: string | null;
    };
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setUploadPct(Math.round((e.loaded / e.total) * 100));
    };
    await new Promise<void>((resolve, reject) => {
      xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject());
      xhr.onerror = () => reject();
      xhr.open("PUT", uploadUrl);
      xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
      xhr.send(file);
    });
    const raw =
      publicUrl ??
      (() => {
        try {
          return new URL(uploadUrl).origin + new URL(uploadUrl).pathname;
        } catch {
          return uploadUrl.split("?")[0];
        }
      })();
    setMeta((m) => ({ ...m, rawUrl: raw }));
    setPhase(2);
  }

  async function submitVideo() {
    if (!meta.rawUrl) return;
    const body: Record<string, unknown> = {
      title: meta.title,
      category_id: meta.category_id,
      city: meta.city || null,
      country: meta.country || null,
      description: meta.description || null,
      raw_url: meta.rawUrl,
    };
    if (meta.collection.mode === "existing" && meta.collection.collectionId) {
      body.collectionId = meta.collection.collectionId;
    }
    if (meta.collection.mode === "new" && meta.collection.newName.trim()) {
      body.newCollection = {
        name: meta.collection.newName.trim(),
        premiumOnly: meta.collection.newPremium,
      };
    }
    const res = await fetch("/api/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) setDone(true);
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-light text-accent">
          <Check className="h-7 w-7" />
        </div>
        <h2 className="font-display text-2xl text-text-pri">You&apos;re all set!</h2>
        <p className="text-sm text-text-sec">
          Your video has been submitted for review. We&apos;ll email you when it&apos;s processed.
        </p>
        <Link href="/collections" className={buttonVariants({ variant: "ghost", size: "md" })}>
          Browse collections →
        </Link>
      </div>
    );
  }

  const indicatorStep: 0 | 1 | 2 = phase <= 1 ? 0 : phase === 2 ? 1 : 2;

  return (
    <div className="space-y-10">
      <StepIndicator current={indicatorStep} />
      {phase === 0 ? (
        <div className="space-y-6">
          <DropZone onFiles={(files) => setFile(files?.[0] ?? null)} />
          {file ? (
            <div className="rounded-2xl border border-border-default bg-bg-surface p-6 text-sm text-text-sec">
              <p className="font-medium text-text-pri">{file.name}</p>
              <p>{(file.size / (1024 * 1024)).toFixed(1)} MB</p>
              <button
                type="button"
                className="mt-2 text-accent hover:underline"
                onClick={() => setFile(null)}
              >
                Change file
              </button>
              <div className="mt-6">
                <Button type="button" variant="primary" onClick={() => void runUpload()}>
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      {phase === 1 ? (
        <div className="space-y-4">
          <ProgressBar value={uploadPct} />
          <p className="text-sm text-text-sec">Uploading… {uploadPct}%</p>
        </div>
      ) : null}
      {phase === 2 ? (
        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            setPhase(3);
          }}
        >
          <Input
            label="Title"
            required
            value={meta.title}
            onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))}
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-pri">Category</label>
            <select
              className="w-full rounded-xl border border-border-default bg-bg-subtle px-4 py-3.5 text-sm text-text-pri focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-ring"
              value={meta.category_id}
              onChange={(e) => setMeta((m) => ({ ...m, category_id: e.target.value }))}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <CollectionAssignmentField
            value={meta.collection}
            onChange={(c) => setMeta((m) => ({ ...m, collection: c }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="City"
              value={meta.city}
              onChange={(e) => setMeta((m) => ({ ...m, city: e.target.value }))}
            />
            <Input
              label="Country"
              value={meta.country}
              onChange={(e) => setMeta((m) => ({ ...m, country: e.target.value }))}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-pri">Description</label>
            <textarea
              value={meta.description}
              onChange={(e) => setMeta((m) => ({ ...m, description: e.target.value }))}
              rows={5}
              className="w-full min-h-[120px] resize-none rounded-xl border border-border-default bg-bg-subtle px-4 py-3.5 text-sm text-text-pri focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-ring"
            />
          </div>
          <label className="flex items-start gap-3 text-sm text-text-sec">
            <input
              type="checkbox"
              required
              checked={meta.consent}
              onChange={(e) => setMeta((m) => ({ ...m, consent: e.target.checked }))}
              className="mt-1 h-4 w-4 rounded border-border-default text-accent"
            />
            I confirm rights to upload and agree to moderation.
          </label>
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => setPhase(0)}>
              Back
            </Button>
            <Button type="submit" variant="primary">
              Continue
            </Button>
          </div>
        </form>
      ) : null}
      {phase === 3 ? (
        <div className="space-y-6 rounded-2xl border border-border-default bg-bg-surface p-8">
          <h2 className="font-display text-2xl text-text-pri">Review</h2>
          <p className="text-sm text-text-sec">{meta.title}</p>
          <Button type="button" variant="primary" size="lg" className="w-full" onClick={() => void submitVideo()}>
            Submit for review
          </Button>
          <p className="text-center text-sm text-text-ter">
            Videos are reviewed within 24 hours. You&apos;ll receive an email notification.
          </p>
        </div>
      ) : null}
    </div>
  );
}
