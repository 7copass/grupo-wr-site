import { whatsappLink } from "@/lib/site";
import { IconWhatsApp } from "./icons";

export default function WhatsAppFab() {
  return (
    <a
      href={whatsappLink("Olá! Quero simular um consórcio com o Grupo WR.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      // z-40: abaixo do cabeçalho e do menu (z-50) e do pop-up (z-100). Menor no
      // celular, para cobrir o mínimo dos botões. O foco usa anel duplo porque
      // ele passa sobre fundos claros e escuros.
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.6)] transition-transform hover:scale-110 focus-visible:shadow-[0_0_0_7px_var(--tinta)] sm:right-5 sm:bottom-5 sm:h-14 sm:w-14"
    >
      <IconWhatsApp className="h-7 w-7 sm:h-8 sm:w-8" />
    </a>
  );
}
