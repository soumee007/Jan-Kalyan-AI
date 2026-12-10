"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Camera, CameraOff, Download, Trash2 } from "lucide-react";

type LocalSnapshot = { src: string; width: number; height: number };

export default function CameraCentre({ compact = false }: { compact?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState<LocalSnapshot | null>(null);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  async function startCamera() {
    setError("");
    setBusy(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access requires HTTPS or localhost and a supported browser.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      if (!videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        throw new Error("Camera preview could not be opened.");
      }
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setActive(true);
    } catch (cause) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (cause instanceof DOMException && cause.name === "NotAllowedError") {
        setError("Camera permission was denied. Allow camera access in your browser settings, then try again.");
      } else if (cause instanceof DOMException && cause.name === "NotFoundError") {
        setError("No camera was found on this device.");
      } else {
        setError(cause instanceof Error ? cause.message : "The camera could not be started.");
      }
    } finally {
      setBusy(false);
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setActive(false);
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setError("Wait until the camera preview is ready, then capture again.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("This browser could not prepare a local image.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setPhoto({ src: canvas.toDataURL("image/jpeg", 0.9), width: canvas.width, height: canvas.height });
    setError("");
  }

  return (
    <div className="space-y-6">
      <header className="rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-[#102f55] via-[#174b72] to-[#0c1a2b] p-6 md:p-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-cyan-300">
          {compact ? "DOCUMENT INTELLIGENCE · CAMERA SCAN" : "CAMERA INTELLIGENCE CENTRE"}
        </p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          {compact ? "Capture a document locally" : "Camera and visual assistance"}
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
          Start the camera only when you choose. The preview and optional snapshot stay in this browser session; nothing is uploaded or analyzed.
        </p>
      </header>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
        <div className="rounded-2xl border border-white/10 bg-[#07111f] p-4">
          <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-xl bg-black sm:min-h-96">
            <video ref={videoRef} autoPlay muted playsInline aria-label="Live camera preview" className={`max-h-[70vh] w-full object-contain ${active ? "block" : "hidden"}`} />
            {!active && <div className="p-8 text-center"><CameraOff className="mx-auto text-slate-500" size={32} /><p className="mt-3 text-sm text-slate-400">Camera is off</p><p className="mt-1 text-xs text-slate-600">Press Start camera to request browser permission.</p></div>}
            {active && <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-red-300/30 bg-black/70 px-3 py-1.5 text-xs text-red-200"><span className="h-2 w-2 animate-pulse rounded-full bg-red-400" />Camera active</span>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {!active
              ? <button type="button" disabled={busy} onClick={() => void startCamera()} className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50"><Camera size={16} />{busy ? "Starting camera…" : "Start camera"}</button>
              : <>
                  <button type="button" onClick={capturePhoto} className="inline-flex items-center gap-2 rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950"><Camera size={16} />Capture locally</button>
                  <button type="button" onClick={stopCamera} className="inline-flex items-center gap-2 rounded-lg border border-red-300/25 px-4 py-2.5 text-sm text-red-200"><CameraOff size={16} />Stop camera</button>
                </>}
          </div>
          {error && <p role="alert" className="mt-3 rounded-lg border border-red-400/20 bg-red-400/5 p-3 text-sm text-red-200">{error}</p>}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
            <h3 className="font-semibold">Privacy controls</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-400">
              <li>Camera starts only after you press the button and grant browser permission.</li>
              <li>The camera indicator stays visible while the stream is active.</li>
              <li>Stop camera releases the device; leaving this page also stops it.</li>
              <li>Captured images remain in page memory and are not uploaded or saved by Jan Kalyan AI.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-amber-300/15 bg-amber-300/5 p-5">
            <h3 className="font-semibold text-amber-100">Not connected yet</h3>
            <p className="mt-2 text-sm leading-6 text-amber-100/75">OCR, translation, document authenticity checks and grievance attachment uploads are not configured. A camera image is not proof of document authenticity.</p>
          </div>
        </aside>
      </section>

      {photo && (
        <section className="rounded-2xl border border-white/8 bg-[#0c1a2b] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-semibold">Local snapshot</h3>
            <div className="flex gap-2">
              <a href={photo.src} download="jan-kalyan-camera-capture.jpg" className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200"><Download size={15} />Download</a>
              <button type="button" onClick={() => setPhoto(null)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300"><Trash2 size={15} />Discard</button>
            </div>
          </div>
          <Image src={photo.src} alt="Camera snapshot held locally in this page" width={photo.width} height={photo.height} unoptimized className="mt-4 max-h-[60vh] w-full rounded-xl object-contain" />
          <p className="mt-2 text-xs text-slate-500">This snapshot is held only in this page&apos;s memory. Download saves a copy to your device.</p>
        </section>
      )}
    </div>
  );
}
