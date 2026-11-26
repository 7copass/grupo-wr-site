// Fotos recortadas das referências do cliente, em public/fiat/.
// Ao trocar um arquivo pelo original, atualize width e height aqui
// (tests/unit/imagens.test.ts confere com o arquivo).

export type Imagem = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export const IMAGENS = {
  heroStrada: {
    src: "/fiat/hero-strada.jpg",
    width: 842,
    height: 454,
    alt: "Picape Fiat Strada Ranch vermelha em um estúdio escuro, com faixas inclinadas cinza e vermelha ao fundo",
  },
  simuladorStrada: {
    src: "/fiat/simulador-strada.jpg",
    width: 804,
    height: 1024,
    alt: "Picape Fiat Strada Ranch vermelha em um estúdio escuro, com uma linha de luz vermelha ao fundo",
  },
  modeloStrada: {
    src: "/fiat/modelo-strada.jpg",
    width: 478,
    height: 345,
    alt: "Fiat Strada prata em uma estrada, com colinas ao pôr do sol",
  },
  modeloPulse: {
    src: "/fiat/modelo-pulse.jpg",
    width: 478,
    height: 345,
    alt: "Fiat Pulse branco com teto preto em uma rua, diante de um prédio envidraçado",
  },
  modeloMobi: {
    src: "/fiat/modelo-mobi.jpg",
    width: 478,
    height: 345,
    alt: "Fiat Mobi cinza em uma rua arborizada",
  },
  bannerFuncionamento: {
    src: "/fiat/banner-funcionamento.jpg",
    width: 1274,
    height: 199,
    alt: "Frente de um carro Fiat cinza-escuro em uma estrada, com montanhas ao pôr do sol",
  },
  chaveFiat: {
    src: "/fiat/chave-fiat.jpg",
    width: 288,
    height: 833,
    alt: "Chave de carro Fiat com botões de travar e destravar sobre couro preto com costura vermelha",
  },
} satisfies Record<string, Imagem>;
