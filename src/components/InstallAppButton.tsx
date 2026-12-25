import { useEffect, useState } from "react";
import { LuDownload } from "react-icons/lu";

// El aviso de instalación de Android/Chrome. Lo guarda el <script> del Layout,
// porque puede llegar antes de que React esté listo.
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
declare global {
    interface Window { installPrompt?: InstallPromptEvent | null }
}

export default function InstallAppButton() {
    const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
    const [installed, setInstalled] = useState(false);

    useEffect(() => {
        // ya abierta como app desde la pantalla de inicio: no mostrar nada
        if (window.matchMedia("(display-mode: standalone)").matches) return setInstalled(true);

        if (window.installPrompt) setPromptEvent(window.installPrompt);
        const onReady = () => setPromptEvent(window.installPrompt ?? null);
        const onInstalled = () => { setInstalled(true); setPromptEvent(null); };

        window.addEventListener("installprompt-ready", onReady);
        window.addEventListener("appinstalled", onInstalled);
        return () => {
            window.removeEventListener("installprompt-ready", onReady);
            window.removeEventListener("appinstalled", onInstalled);
        };
    }, []);

    // Solo aparece cuando el navegador permite instalar (Chrome en Android, sobre todo)
    if (installed || !promptEvent) return null;

    const install = async () => {
        await promptEvent.prompt();           // abre el aviso nativo de Android
        await promptEvent.userChoice;
        window.installPrompt = null;          // solo se puede usar una vez
        setPromptEvent(null);
    };

    return (
        <button
            type="button"
            onClick={install}
            className="flex items-center gap-4 rounded-3xl border border-white/10 bg-[#1C1918] p-4 text-left active:scale-[0.98] transition-transform"
        >
            <img src="/icon-192.png" alt="" className="size-12 rounded-2xl" />
            <span className="flex flex-1 flex-col">
                <span className="font-bold text-white">Install Pachas</span>
                <span className="text-sm text-[#A8A29E]">Add it to your home screen like an app</span>
            </span>
            <LuDownload aria-hidden className="size-5 text-white" />
        </button>
    );
}
