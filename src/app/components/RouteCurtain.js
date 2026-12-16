"use client";

export default function RouteCurtain({ label = "Betöltés" }) {
  return (
    <div className="tf-curtain" role="status" aria-live="polite">
      <div className="tf-curtain-glow" />
      <div className="tf-curtain-mark" aria-hidden="true">
        <span className="tf-orbit" />
        <span className="tf-orbit tf-orbit-b" />
        <span className="tf-core">T</span>
      </div>
      <p className="tf-curtain-label">{label}</p>
      <div className="tf-curtain-track" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
