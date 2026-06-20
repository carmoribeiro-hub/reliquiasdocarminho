import moedas from "@/assets/cat-moedas.jpg";
import videogames from "@/assets/cat-videogames.jpg";
import vinis from "@/assets/cat-vinis.jpg";
import calculadoras from "@/assets/cat-calculadoras.jpg";
import radios from "@/assets/cat-radios.jpg";
import maquinas from "@/assets/cat-maquinas.jpg";
import arte from "@/assets/cat-arte.jpg";

export type Raridade = "Comum" | "Pouco Comum" | "Raro" | "Muito Raro" | "Peça Única";

export type Categoria = {
  slug: string;
  nome: string;
  descricao: string;
  imagem: string;
};

export const categorias: Categoria[] = [
  { slug: "moedas", nome: "Moedas", descricao: "Numismática brasileira e mundial — réis, cruzeiros, comemorativas.", imagem: moedas },
  { slug: "cedulas", nome: "Cédulas", descricao: "Notas raras de épocas que marcaram a economia do Brasil.", imagem: moedas },
  { slug: "videogames", nome: "Videogames", descricao: "Consoles, controles e cartuchos da era de ouro retrô.", imagem: videogames },
  { slug: "calculadoras", nome: "Calculadoras", descricao: "As primeiras máquinas de calcular eletrônicas, em vidro e LED.", imagem: calculadoras },
  { slug: "vinis", nome: "Discos de Vinil", descricao: "LPs originais, compactos e bolachões em estado preservado.", imagem: vinis },
  { slug: "radios", nome: "Rádios Antigos", descricao: "Receptores valvulados em madeira nobre e Bakelite.", imagem: radios },
  { slug: "maquinas", nome: "Máquinas de Escrever", descricao: "Olivetti, Remington, Olympia — peças mecânicas em ação.", imagem: maquinas },
  { slug: "objetos-domesticos", nome: "Objetos Domésticos", descricao: "Utensílios, ferros, latas e bibelôs do cotidiano antigo.", imagem: radios },
  { slug: "ferramentas", nome: "Ferramentas Antigas", descricao: "Instrumentos de trabalho artesanal, forjados e únicos.", imagem: maquinas },
  { slug: "brinquedos", nome: "Brinquedos", descricao: "Carrinhos, bonecas e jogos que atravessaram gerações.", imagem: videogames },
  { slug: "restauradas", nome: "Peças Restauradas", descricao: "Resgatadas com técnica artesanal, prontas para nova vida.", imagem: radios },
  { slug: "arte-sustentavel", nome: "Arte Sustentável", descricao: "Esculturas e objetos criados a partir de peças descartadas.", imagem: arte },
];

export type Peca = {
  id: string;
  titulo: string;
  categoria: string;
  ano: string;
  fabricante?: string;
  estado: string;
  raridade: Raridade;
  preco?: number;
  imagem: string;
  descricao: string;
  curiosidade: string;
  vendido?: boolean;
};

export const pecas: Peca[] = [
  {
    id: "atari-2600",
    titulo: "Atari 2600 — Modelo Woody",
    categoria: "videogames",
    ano: "1977–1982",
    fabricante: "Atari, Inc.",
    estado: "Excelente — funcionando",
    raridade: "Raro",
    preco: 890,
    imagem: videogames,
    descricao:
      "Console que popularizou o videogame doméstico no mundo. O painel de madeira é a marca registrada da primeira geração.",
    curiosidade:
      "Foi o primeiro console a aceitar cartuchos intercambiáveis em larga escala — abrindo o mercado de jogos como o conhecemos.",
  },
  {
    id: "moeda-300reis",
    titulo: "300 Réis — Brasil Império, 1889",
    categoria: "moedas",
    ano: "1889",
    fabricante: "Casa da Moeda do Brasil",
    estado: "Bem conservada",
    raridade: "Muito Raro",
    preco: 1450,
    imagem: moedas,
    descricao:
      "Cunhada no último ano do Império, traz o efígie de D. Pedro II. Peça de transição histórica entre Império e República.",
    curiosidade:
      "Algumas variantes desta moeda valem hoje mais de 100 vezes seu valor de face original em prata.",
  },
  {
    id: "calc-hp35",
    titulo: "HP-35 — Primeira científica de bolso",
    categoria: "calculadoras",
    ano: "1972",
    fabricante: "Hewlett-Packard",
    estado: "Funcional, display íntegro",
    raridade: "Raro",
    preco: 1200,
    imagem: calculadoras,
    descricao:
      "Considerada a primeira calculadora científica de bolso do mundo. Custava o equivalente a um carro popular na época.",
    curiosidade:
      "A HP-35 tornou as réguas de cálculo obsoletas em menos de cinco anos.",
  },
  {
    id: "vinil-elis",
    titulo: "LP Elis Regina — 'Elis' (1972)",
    categoria: "vinis",
    ano: "1972",
    fabricante: "Philips",
    estado: "Capa original, vinil sem riscos",
    raridade: "Pouco Comum",
    preco: 260,
    imagem: vinis,
    descricao: "Disco icônico da MPB, gravado no auge da carreira de Elis Regina.",
    curiosidade: "Prensagem original brasileira, com encarte e selo Philips em condição rara.",
  },
  {
    id: "radio-bake",
    titulo: "Rádio Valvulado Semp — Anos 50",
    categoria: "radios",
    ano: "≈ 1955",
    fabricante: "Semp",
    estado: "Restaurado, em funcionamento",
    raridade: "Raro",
    preco: 980,
    imagem: radios,
    descricao: "Receptor em madeira nobre com válvulas originais e dial iluminado.",
    curiosidade: "Capta AM e ondas curtas — recebia transmissões internacionais durante a Guerra Fria.",
  },
  {
    id: "olivetti",
    titulo: "Olivetti Lettera 32",
    categoria: "maquinas",
    ano: "1963",
    fabricante: "Olivetti",
    estado: "Mecânica perfeita",
    raridade: "Pouco Comum",
    preco: 720,
    imagem: maquinas,
    descricao: "Máquina portátil amada por jornalistas e escritores em todo o mundo.",
    curiosidade: "Foi a máquina usada por Cormac McCarthy para escrever quase toda a sua obra.",
  },
  {
    id: "engrenagem",
    titulo: "Escultura 'Memória Mecânica'",
    categoria: "arte-sustentavel",
    ano: "2024",
    fabricante: "Atelier Carminho",
    estado: "Peça única, assinada",
    raridade: "Peça Única",
    preco: 1850,
    imagem: arte,
    descricao: "Assemblage feita com engrenagens de relógios antigos, chaves esquecidas e ferragens resgatadas.",
    curiosidade: "Cada peça utilizada tem mais de 60 anos — uma celebração ao que se recusa a ser descartado.",
  },
  {
    id: "cedula-cruzado",
    titulo: "Cédula 1 Cruzado — 1986",
    categoria: "cedulas",
    ano: "1986",
    fabricante: "Casa da Moeda do Brasil",
    estado: "Flor de estampa",
    raridade: "Comum",
    preco: 35,
    imagem: moedas,
    descricao: "Marco do Plano Cruzado, primeira tentativa de estabilização monetária dos anos 80.",
    curiosidade: "Foi impressa por menos de dois anos antes da chegada do Cruzado Novo.",
  },
];

export type Artigo = {
  slug: string;
  titulo: string;
  resumo: string;
  epoca: string;
  categoria: string;
  imagem: string;
};

export const artigos: Artigo[] = [
  {
    slug: "calculadoras-anos-70",
    titulo: "Por que as calculadoras dos anos 70 eram tão caras?",
    resumo:
      "Antes da revolução do silício, possuir uma calculadora científica era um símbolo de status comparável a ter um automóvel.",
    epoca: "Década de 1970",
    categoria: "Eletrônicos",
    imagem: calculadoras,
  },
  {
    slug: "historia-do-atari",
    titulo: "Como surgiu o videogame Atari",
    resumo:
      "Em uma garagem da Califórnia, Nolan Bushnell deu início a uma indústria que mudaria a infância de gerações inteiras.",
    epoca: "1972 – 1982",
    categoria: "Videogames Retrô",
    imagem: videogames,
  },
  {
    slug: "moedas-brasileiras-raras",
    titulo: "Moedas brasileiras raras que quase ninguém conhece",
    resumo:
      "Da fase imperial às comemorativas de Copa do Mundo, conheça peças escondidas que valem fortunas em coleções.",
    epoca: "1822 – atual",
    categoria: "Numismática",
    imagem: moedas,
  },
  {
    slug: "vinil-renascimento",
    titulo: "O renascimento dos discos de vinil",
    resumo:
      "Por que uma geração que cresceu com streaming voltou a ouvir música pelos sulcos de um disco?",
    epoca: "1948 – hoje",
    categoria: "Colecionismo",
    imagem: vinis,
  },
];