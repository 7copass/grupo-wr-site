// Motivo das três faixas inclinadas /// do visual Fiat. Só decoração.
// Tamanho e cor padrão vêm da classe .faixas (globals.css); ajuste com
// className, por exemplo "h-16" ou "text-white".

export default function Faixas({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`faixas ${className}`.trim()}
      viewBox="0 0 104 72"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 72 30 0h18L18 72Z" />
      <path d="M28 72 58 0h18L46 72Z" />
      <path d="M56 72 86 0h18L74 72Z" />
    </svg>
  );
}
