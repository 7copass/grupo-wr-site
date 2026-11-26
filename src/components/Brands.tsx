import Image from "next/image";

// Dimensões reais dos PNGs (public/brands/*.png) para o next/image calcular
// o aspect-ratio corretamente — a altura exibida é controlada via className.
const brands = [
  { src: "/brands/fiat.png", alt: "Fiat Consórcio", w: 480, h: 320 },
  {
    src: "/brands/volkswagen.png",
    alt: "Consórcio Volkswagen com a Embracon",
    w: 480,
    h: 232,
  },
  { src: "/brands/yamaha.png", alt: "Yamaha Consórcio", w: 480, h: 223 },
  { src: "/brands/embracon.png", alt: "Consórcio Embracon", w: 480, h: 233 },
  { src: "/brands/ancora.png", alt: "Âncora Consórcios", w: 480, h: 194 },
];

export default function Brands() {
  return (
    // Fundo escuro obrigatório: os PNGs têm halo escuro ao redor dos logos.
    <section id="marcas" className="secao-escura section">
      <div className="container-wr">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">
            Marcas parceiras
          </p>
          <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl lg:text-5xl">
            Autorizados a trabalhar com as melhores marcas
          </h2>
          <span className="risco mx-auto" aria-hidden="true" />
          <p className="mx-auto mt-6 max-w-2xl text-white/75">
            Representamos administradoras e marcas de referência no mercado de
            consórcios do Brasil.
          </p>
        </div>

        <ul className="mx-auto mt-12 flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-8 sm:gap-x-14">
          {brands.map((b) => (
            <li key={b.src} className="flex h-12 items-center sm:h-16">
              <Image
                src={b.src}
                alt={b.alt}
                width={b.w}
                height={b.h}
                className="h-full w-auto max-w-[200px] object-contain sm:max-w-[240px]"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
