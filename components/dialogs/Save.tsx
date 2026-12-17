"use client";
import { useState } from "react";
import type { Cloud } from "@/hooks/useCloud";
import { cloudReady, providerName, PROVIDERS } from "@/lib/cloud";
import { fromCode, toCode, type Progress } from "@/lib/progress";
import { Row } from "./Controls";
import { Modal } from "./Modal";

const STATUS = {
  idle: "Your progress is saved to your account as you play.",
  saving: "Saving…",
  saved: "Saved to your account.",
  error:
    "Could not reach your account. Progress is still saved on this device. Check your connection and try again.",
};

function Account({ cloud }: { cloud: Cloud }) {
  const [sure, setSure] = useState(false);
  if (!cloud.user)
    return (
      <>
        <p className="lead">Sign in to keep your progress on every device.</p>
        {PROVIDERS.map((p) => (
          <button key={p} type="button" className="main full" onClick={() => cloud.signIn(p)}>
            Sign in with {providerName(p)}
          </button>
        ))}
        {cloud.status === "error" && (
          <p className="lead" role="alert">
            Sign-in did not work. Please try again.
          </p>
        )}
      </>
    );
  return (
    <>
      <p className="lead">
        Signed in as {cloud.user.name}. <span role="status">{STATUS[cloud.status]}</span>
      </p>
      <Row>
        <button type="button" className="quiet" onClick={cloud.signOut}>
          Sign out
        </button>
        <button
          type="button"
          className="quiet danger"
          onClick={() => (sure ? cloud.deleteAccount() : setSure(true))}
        >
          {sure ? "Yes, delete my account" : "Delete account"}
        </button>
      </Row>
      {sure && (
        <p className="lead">
          This removes your account and its saved progress for good. Progress on this device stays.
        </p>
      )}
    </>
  );
}

export function SaveDialog({
  progress,
  cloud,
  onRestore,
  onClose,
}: {
  progress: Progress;
  cloud: Cloud;
  onRestore(p: Progress): void;
  onClose(): void;
}) {
  const [note, setNote] = useState(""),
    [input, setInput] = useState("");
  const code = toCode(progress);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setNote("Copied. Keep it somewhere safe.");
    } catch {
      setNote("Press and hold the code to copy it.");
    }
  }
  function restore() {
    const p = fromCode(input);
    if (p) {
      onRestore(p);
      setInput("");
      setNote("Progress restored.");
    } else setNote("That code is not complete. Copy all of it and try again.");
  }
  return (
    <Modal title="Save your progress" onClose={onClose}>
      {cloudReady && (
        <>
          <Account cloud={cloud} />
          <hr />
        </>
      )}
      <p className="lead">
        Your progress is kept in this browser. To move it to another device, copy this code and restore it
        there.
      </p>
      <label className="field">
        Your backup code
        <input readOnly value={code} onFocus={(e) => e.target.select()} />
      </label>
      <button type="button" className="main full" onClick={copy}>
        Copy code
      </button>
      <label className="field">
        Restore from a code
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a code that starts with MJ2"
          autoComplete="off"
        />
      </label>
      <button type="button" className="quiet full" disabled={!input.trim()} onClick={restore}>
        Restore, replacing progress here
      </button>
      <p className="lead" role="status">
        {note}
      </p>
    </Modal>
  );
}
