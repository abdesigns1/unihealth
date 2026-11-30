"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

import { useClearFormOnLeave } from "@/features/auth/use-clear-form-on-leave";
import styles from "./profile-screen.module.css";

type UploadedDocument = {
  id: string;
  name: string;
  type: string;
  url: string;
};

function asObject(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function firstString(object: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    if (typeof object[key] === "string" && object[key]) return object[key] as string;
  }
  return "";
}

function safeDocumentUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function documentFromResponse(value: unknown): UploadedDocument | null {
  const object = asObject(value);
  if (!object) return null;
  const id = firstString(object, ["id", "documentId"]);
  const name = firstString(object, ["originalName", "fileName", "filename", "name"]);
  const type = firstString(object, ["type", "documentType"]);
  const file = asObject(object.file);
  const url = safeDocumentUrl(
    firstString(object, [
      "url",
      "fileUrl",
      "file_url",
      "documentUrl",
      "downloadUrl",
      "secureUrl",
      "secure_url",
      "cloudinaryUrl",
      "storageUrl",
      "filePath",
      "path",
    ]) || (file ? firstString(file, ["url", "secureUrl", "path"]) : ""),
  );
  if (!id && !name) return null;
  return { id, name: name || "Uploaded document", type, url };
}

function documentListFromResponse(payload: unknown): UploadedDocument[] | null {
  const root = asObject(payload);
  const data = root?.data ?? payload;
  const container = asObject(data);
  const list = Array.isArray(data)
    ? data
    : (container?.documents ?? container?.items ?? root?.documents);
  if (!Array.isArray(list)) return null;
  return list
    .map(documentFromResponse)
    .filter((item): item is UploadedDocument => item !== null);
}

export function LiveDocumentUpload() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedDocuments, setSavedDocuments] = useState<UploadedDocument[]>([]);
  const [recentDocument, setRecentDocument] = useState<UploadedDocument | null>(null);
  const [listStatus, setListStatus] = useState<"loading" | "available" | "unavailable">(
    "loading",
  );
  const previewUrl = useRef("");
  const { formRef, clearForm } = useClearFormOnLeave();

  useEffect(() => {
    const controller = new AbortController();
    async function loadDocuments() {
      try {
        const response = await fetch("/api/patient/documents", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Document list unavailable.");
        const list = documentListFromResponse(await response.json());
        if (!list) throw new Error("Document list unavailable.");
        if (!controller.signal.aborted) {
          setSavedDocuments(list);
          setListStatus("available");
        }
      } catch {
        if (!controller.signal.aborted) setListStatus("unavailable");
      }
    }
    void loadDocuments();
    return () => {
      controller.abort();
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get("document");
    if (!(file instanceof File)) return;
    const selectedType = String(formData.get("type") ?? "other");
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/patient/documents", {
        method: "POST",
        body: formData,
      });
      const payload: unknown = await response.json();
      const data = asObject(payload) ?? {};
      if (!response.ok || data.success === false)
        throw new Error(
          typeof data.message === "string" ? data.message : "Upload failed.",
        );
      const envelope = asObject(data.data) ?? data;
      const serverDocument = documentFromResponse(envelope.document ?? envelope);
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      previewUrl.current = URL.createObjectURL(file);
      setRecentDocument({
        id: serverDocument?.id ?? "",
        name: file.name,
        type: serverDocument?.type || selectedType,
        url: previewUrl.current,
      });
      clearForm();
      setMessage("Document uploaded.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  async function removeDocument(document: UploadedDocument) {
    if (!document.id || !window.confirm(`Delete ${document.name}?`)) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(
        `/api/patient/documents/${encodeURIComponent(document.id)}`,
        { method: "DELETE" },
      );
      const payload: unknown = await response.json().catch(() => ({}));
      const data = asObject(payload) ?? {};
      if (!response.ok || data.success === false)
        throw new Error(
          typeof data.message === "string" ? data.message : "Delete failed.",
        );
      if (recentDocument?.id === document.id) {
        setRecentDocument(null);
        if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
        previewUrl.current = "";
      }
      setSavedDocuments((current) => current.filter((item) => item.id !== document.id));
      setMessage("Document deleted.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  const documents = [
    ...(recentDocument ? [recentDocument] : []),
    ...savedDocuments.filter(
      (item) => !recentDocument?.id || item.id !== recentDocument.id,
    ),
  ];

  return (
    <section className={styles.infoPanel}>
      <h2 className={styles.panelTitle}>Upload Documents</h2>
      <form
        autoComplete="off"
        className={styles.uploadArea}
        onSubmit={submit}
        ref={formRef}
      >
        <label>
          Document file
          <input accept=".jpg,.jpeg,.png,.pdf" name="document" required type="file" />
        </label>
        <label>
          Document type
          <select name="type">
            <option value="lab_result">Lab result</option>
            <option value="prescription">Prescription</option>
            <option value="scan">Scan</option>
            <option value="other">Other</option>
          </select>
        </label>
        <button disabled={busy} type="submit">
          {busy ? "Uploading…" : "Upload document"}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
      <div className={styles.documentList}>
        <h3>Uploaded documents</h3>
        {documents.length > 0 ? (
          <ul>
            {documents.map((document, index) => (
              <li key={document.id || `${document.name}-${index}`}>
                <div>
                  <strong>{document.name}</strong>
                  {document.type && <span>{document.type.replaceAll("_", " ")}</span>}
                </div>
                {document.url ? (
                  <a href={document.url} rel="noopener noreferrer" target="_blank">
                    View
                  </a>
                ) : (
                  <span>View unavailable: no usable download link supplied</span>
                )}
                {document.id && (
                  <button
                    disabled={busy}
                    onClick={() => void removeDocument(document)}
                    type="button"
                  >
                    Delete
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : listStatus === "loading" ? (
          <p>Loading documents…</p>
        ) : listStatus === "available" ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <p>
            Unable to load previous uploads. The API does not document a list endpoint.
          </p>
        )}
        {listStatus === "unavailable" && recentDocument && (
          <p>This recent upload is visible until you leave this page.</p>
        )}
      </div>
    </section>
  );
}
