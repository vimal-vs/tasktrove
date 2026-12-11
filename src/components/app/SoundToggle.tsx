"use client";

import { SpeakerLoudIcon, SpeakerOffIcon } from "@radix-ui/react-icons";
import { setSoundsEnabled, useSoundsEnabled } from "@/src/lib/sounds";
import { Button } from "../ui/button";
import { Switch } from "../ui/switch";

export default function SoundToggle({ variant = "icon" }: { variant?: "icon" | "switch" }) {
    const on = useSoundsEnabled();
    if (variant === "switch") {
        return <Switch checked={on} onCheckedChange={setSoundsEnabled} aria-label="Sound effects" />;
    }
    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setSoundsEnabled(!on)}
            aria-label={on ? "Turn sounds off" : "Turn sounds on"}
            title={on ? "Sounds on" : "Sounds off"}
        >
            {on ? <SpeakerLoudIcon className="h-4 w-4" /> : <SpeakerOffIcon className="h-4 w-4 text-neutral-400" />}
        </Button>
    );
}
