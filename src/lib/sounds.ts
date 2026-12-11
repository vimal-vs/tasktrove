"use client";

import { useEffect, useState } from "react";

export type SoundName = "complete" | "undo" | "add" | "delete" | "error";

const KEY = "tt-sounds";
const EVENT = "tt-sounds-change";

let ctx: AudioContext | null = null;

export function soundsEnabled(): boolean {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(KEY) !== "off";
}

export function setSoundsEnabled(on: boolean) {
    localStorage.setItem(KEY, on ? "on" : "off");
    window.dispatchEvent(new Event(EVENT));
    if (on) play("complete");
}

export function useSoundsEnabled(): boolean {
    const [on, setOn] = useState(true);
    useEffect(() => {
        const read = () => setOn(soundsEnabled());
        read();
        window.addEventListener(EVENT, read);
        window.addEventListener("storage", read);
        return () => {
            window.removeEventListener(EVENT, read);
            window.removeEventListener("storage", read);
        };
    }, []);
    return on;
}

function audio(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
}

function tone(ac: AudioContext, freq: number, start: number, length: number, opts: { type?: OscillatorType; gain?: number; slideTo?: number } = {}) {
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    const t = ac.currentTime + start;
    osc.type = opts.type ?? "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t + length);
    const peak = opts.gain ?? 0.12;
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(peak, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(amp).connect(ac.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
}

export function play(name: SoundName) {
    if (!soundsEnabled()) return;
    const ac = audio();
    if (!ac) return;
    try {
        switch (name) {
            case "complete":
                tone(ac, 659.25, 0, 0.16, { gain: 0.1 });
                tone(ac, 987.77, 0.08, 0.28, { gain: 0.09 });
                tone(ac, 1318.5, 0.08, 0.22, { gain: 0.03, type: "triangle" });
                break;
            case "undo":
                tone(ac, 523.25, 0, 0.14, { gain: 0.07, slideTo: 392 });
                break;
            case "add":
                tone(ac, 440, 0, 0.12, { gain: 0.08, slideTo: 880, type: "triangle" });
                break;
            case "delete":
                tone(ac, 300, 0, 0.18, { gain: 0.08, slideTo: 140, type: "triangle" });
                break;
            case "error":
                tone(ac, 220, 0, 0.12, { gain: 0.06, type: "square" });
                tone(ac, 196, 0.13, 0.16, { gain: 0.05, type: "square" });
                break;
        }
    } catch {}
}
