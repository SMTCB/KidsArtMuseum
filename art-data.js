// Artwork data — THE catalogue. Schema is fixed and binding: see ART_GUIDE.md §1.
// `w`/`h` are the original pixel dimensions (frames are sized from their ratio).
// `dots` are tap-to-discover details (x,y are % of the image).
// `anim` is a key into window.ANIMS, defined at the bottom of art-animations.jsx.
// Append new ids to window.HALLWAY_ORDER at the bottom of this file.
window.ART = [
  {
    id: "miro",
    title: "O Senhor Vermelho",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel Miró",
    src: "assets/art/miro/photo.jpeg",
    w: 3648, h: 4799,
    bg: "#225f9e",
    palette: ["#b9261c", "#225f9e", "#ccc343", "#f4ede0", "#0d1d33"],
    anim: "piscadela",
    dots: [
      { x: 16, y: 26, label: "Olho amarelo", detail: "Espera: ele pisca-te o olho" },
      { x: 68, y: 24, label: "Olho vermelho", detail: "Também pisca!" },
      { x: 50, y: 88, label: "Os p\u00e9s", detail: "Pronto para correr" }
    ]
  },
  {
    id: "vangogh",
    title: "Os Girass\u00f3is do Miguel",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel van Gogh",
    src: "assets/art/vangogh/photo.jpeg",
    w: 3600, h: 5159,
    bg: "#d6a93a",
    palette: ["#d6a93a", "#a6c9c2", "#7a3a1f", "#f1e4b8"],
    anim: "sunflowers",
    dots: [
      { x: 30, y: 30, label: "Girassol", detail: "Vira-se para o sol" },
      { x: 50, y: 75, label: "Jarro de barro", detail: "Pintado \u00e0 m\u00e3o" },
      { x: 50, y: 8, label: "Assinatura", detail: "MIGUEL no topo" }
    ]
  },
  {
    id: "portrait",
    title: "Auto-Retrato (com nariz que mexe)",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/portrait/photo.jpeg",
    w: 2900, h: 5308,
    bg: "#efe6cf",
    palette: ["#efe6cf", "#1a1a1a", "#7a3a1f", "#3a6b4a"],
    anim: "portrait",
    dots: [
      { x: 50, y: 32, label: "Nariz 3D", detail: "Sai do papel!" },
      { x: 32, y: 25, label: "Olho esquerdo", detail: "Segue o cursor" },
      { x: 50, y: 50, label: "Sorriso de l\u00e3", detail: "Cosido com fio vermelho" }
    ]
  },
  {
    id: "matisse",
    title: "Forma Azul (pend\u00edculo)",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel Matisse",
    src: "assets/art/matisse/photo.jpeg",
    w: 3334, h: 3349,
    bg: "#b09778",
    palette: ["#1f8fd4", "#b09778", "#9a8466"],
    anim: "pendulo",
    dots: [
      { x: 45.5, y: 0.8, label: "Fio", detail: "Pendurado no ar" },
      { x: 10, y: 45, label: "Cartão canelado", detail: "Às riscas, ao alto" },
      { x: 80, y: 80, label: "Pingos de tinta", detail: "Azul, laranja e cor-de-rosa" }
    ]
  },
  {
    id: "eraumavez",
    title: "Era Uma Vez\u2026",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/eraumavez/photo.jpeg",
    w: 3942, h: 5180,
    bg: "#f1ece1",
    palette: ["#d07682", "#1a3a8a", "#e6c12a", "#f1ece1"],
    anim: "story",
    dots: [
      { x: 15, y: 35, label: "Gato cor-de-rosa", detail: "Tem bigodes" },
      { x: 45, y: 30, label: "Cobra azul", detail: "Com l\u00edngua de fora" },
      { x: 80, y: 35, label: "Castelo", detail: "Onde mora a princesa" },
      { x: 50, y: 85, label: "Girafa amarela", detail: "Toca no arco-\u00edris" }
    ]
  },
  {
    id: "clay",
    title: "Gato de Barro",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel Bragan\u00e7a",
    src: "assets/art/clay/photo.jpeg",
    w: 3140, h: 4500,
    bg: "#c0a079",
    palette: ["#c87b66", "#c0a079", "#9d6552"],
    anim: "palitos",
    medium: "Barro e palitos",
    dots: [
      { x: 50, y: 25, label: "Cara de gato", detail: "Orelhas e olhos" },
      { x: 50, y: 55, label: "Bra\u00e7os de palito", detail: "Espetados no corpo" },
      { x: 80, y: 88, label: "Bolinhas extra", detail: "Sobrou barro" }
    ]
  },
  {
    id: "warhol",
    title: "Auto-Retrato Pop",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel \u00b7 \u00e0 maneira de Andy Warhol",
    src: "assets/art/warhol/photo.jpeg",
    w: 3596, h: 5198,
    bg: "#ec3a8a",
    palette: ["#ec3a8a", "#f7d54a", "#3aa46a", "#f08a2a", "#2a6fd8", "#a04acb"],
    anim: "warhol",
    dots: [
      { x: 26, y: 26, label: "Rosa choque", detail: "Cabelo vermelho, sobrancelhas azuis" },
      { x: 74, y: 26, label: "Amarelo limonada", detail: "Cabelo verde, boca vermelha" },
      { x: 26, y: 74, label: "Verde relva", detail: "Cabelo verde, boca verde" },
      { x: 74, y: 74, label: "Laranja pop", detail: "Cabelo azul, boca azul" }
    ]
  },
  {
    id: "mbappe",
    title: "Composi\u00e7\u00e3o Livre (Mbap\u00e9)",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/mbappe/photo.jpeg",
    w: 3737, h: 4961,
    bg: "#c1181f",
    palette: ["#c1181f", "#1f7a3a", "#f1ece1", "#1a2a5a", "#d68a6a"],
    anim: "relogio",
    medium: "Recorte e colagem",
    dots: [
      { x: 26, y: 27, label: "Audemars Piguet", detail: "O rel\u00f3gio que o Mbap\u00e9 usa" },
      { x: 65, y: 22, label: "A casa de f\u00e9rias", detail: "Onde estaciona o carro" },
      { x: 65, y: 56, label: "M B A P", detail: "Escrito com tinta azul" },
      { x: 35, y: 85, label: "Lou\u00e7a", detail: "Recortada de uma revista" }
    ]
  },
  {
    id: "manuelfigure",
    title: "O Maestro de Bon\u00e9 Preto",
    artist: "Manuel",
    age: 7,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/manuelfigure/photo.jpeg",
    w: 2223, h: 2682,
    bg: "#e8d96a",
    palette: ["#1f8a4a", "#1a1a1a", "#e8d96a", "#c8211c", "#7a3a1f"],
    anim: "jogador",
    dots: [
      { x: 50, y: 28, label: "Bon\u00e9 preto", detail: "Sempre na cabe\u00e7a" },
      { x: 27, y: 55, label: "M\u00e3o esquerda", detail: "Levantada para sa\u00fadar" },
      { x: 73, y: 55, label: "M\u00e3o direita", detail: "A acenar tamb\u00e9m" },
      { x: 50, y: 50, label: "Camisola \u00e0s riscas", detail: "Verde e branca" }
    ]
  },
  {
    id: "luna",
    title: "LUNA",
    artist: "Manuel",
    age: 7,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/luna/photo.jpeg",
    w: 777, h: 3608,
    bg: "#82ab8b",
    palette: ["#4f6ed1", "#d75441", "#e6c12a", "#82ab8b", "#cf6673"],
    anim: "luar",
    dots: [
      { x: 22, y: 25, label: "A lua", detail: "Lá em cima: vê-a acender" },
      { x: 40, y: 37, label: "Tiras azuis", detail: "Papel de seda" },
      { x: 50, y: 55, label: "Renda branca", detail: "Doily da cozinha" },
      { x: 50, y: 85, label: "Janela vermelha", detail: "Casa com M" }
    ]
  },
  {
    id: "diadamae",
    title: "Dia da M\u00e3e 2026",
    artist: "Muna",
    age: 4,
    year: 2026,
    signature: "Muna",
    src: "assets/art/diadamae/photo.jpeg",
    w: 2363, h: 3655,
    bg: "#d18aa8",
    palette: ["#d18aa8", "#f7d54a", "#ec3a2a", "#8db97f", "#3980e6", "#a04acb"],
    anim: "rainbow",
    interactive: "paint-rainbow",
    dots: [
      { x: 80, y: 12, label: "Sol", detail: "Sempre a brilhar" },
      { x: 30, y: 70, label: "O artista", detail: "A pintar o c\u00e9u" },
      { x: 50, y: 35, label: "Arco-\u00edris", detail: "Toca para pintar!" }
    ]
  },
  {
    id: "portal",
    title: "Um Portal Para a Minha Cabeça",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/portal/photo.jpeg",
    w: 1500, h: 1110,
    bg: "#4bae6a",
    palette: ["#4bae6a", "#c06921", "#21529d", "#c8321e", "#7a4510"],
    anim: "portal",
    dots: [
      { x: 66, y: 52, label: "O portal", detail: "Cor de chocolate" },
      { x: 13, y: 38, label: "Risco azul", detail: "Forte, forte, forte" },
      { x: 88, y: 30, label: "Rabisco vermelho", detail: "Cor de fogo" },
      { x: 50, y: 95, label: "O carimbo", detail: "Inventarte 26/27" }
    ]
  },
  {
    id: "casaaranhas",
    title: "Uma Casa das Aranhas",
    artist: "Muna",
    age: 4,
    year: 2026,
    signature: "Muna",
    src: "assets/art/casaaranhas/photo.jpeg",
    w: 1500, h: 1119,
    bg: "#abd464",
    palette: ["#abd464", "#d8281e", "#ec871e", "#7eb0ce", "#5b3b2a"],
    anim: "teia",
    dots: [
      { x: 30, y: 65, label: "A casa", detail: "Onde moram as aranhas" },
      { x: 62, y: 60, label: "Teia vermelha", detail: "Voltas e mais voltas" },
      { x: 70, y: 27, label: "Teia laranja", detail: "Cor de sol" },
      { x: 36, y: 8, label: "O carimbo", detail: "Inventarte 26/27" }
    ]
  },
  {
    id: "rasgacola",
    title: "Rasga, Cola e Descola!",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/rasgacola/photo.jpeg",
    w: 1439, h: 2000,
    bg: "#c8b898",
    palette: ["#c8b898", "#b58958", "#899175", "#9d695b", "#5d503d"],
    medium: "Colagem",
    anim: "rasgacola",
    dots: [
      { x: 50, y: 11, label: "O título", detail: "Escrito à máquina" },
      { x: 43, y: 36, label: "O rosa", detail: "Um pedaço rasgado" },
      { x: 48, y: 62, label: "O lilás", detail: "Pintado à aguarela" },
      { x: 86, y: 84, label: "O castanho", detail: "Cola e descola" }
    ]
  },
  {
    id: "meiodemim",
    title: "1/2 de Mim",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/meiodemim/photo.jpeg",
    w: 2000, h: 1345,
    bg: "#b8a888",
    palette: ["#b8a888", "#e0601c", "#56120f", "#8e846d", "#a9a83a"],
    medium: "Cera e fotografia",
    anim: "meiodemim",
    dots: [
      { x: 20, y: 12, label: "O cabelo", detail: "Rabiscos a voar" },
      { x: 23, y: 80, label: "A língua", detail: "Vermelha, a sair" },
      { x: 67.5, y: 48, label: "O outro lado", detail: "Metade fotografia" },
      { x: 93, y: 96, label: "O carimbo", detail: "Inventarte" }
    ]
  },
  {
    id: "maemargarida",
    title: "Mãe Margarida",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/maemargarida/photo.jpeg",
    w: 1368, h: 2000,
    bg: "#a41302",
    palette: ["#a41302", "#d8c8a8", "#a17b3e", "#706246", "#1c1c1c"],
    medium: "Colagem",
    anim: "maemargarida",
    dots: [
      { x: 58, y: 13, label: "Corações de cartão", detail: "Recortados à mão" },
      { x: 66.4, y: 50, label: "O olho verdadeiro", detail: "Recortado de uma fotografia" },
      { x: 22, y: 39.5, label: "O outro olho", detail: "Desenhado com pestanas" },
      { x: 42, y: 62.5, label: "O sorriso", detail: "Traços cruzados a lápis" }
    ]
  },
  {
    id: "agentesecreto",
    title: "Agente Secreto",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/agentesecreto/photo.jpeg",
    w: 2000, h: 1155,
    bg: "#d8c8a8",
    palette: ["#d8c8a8", "#c8b898", "#98927e", "#712a24", "#7d643c"],
    medium: "Colagem e cartão",
    anim: "agentesecreto",
    dots: [
      { x: 14, y: 32, label: "O bigode", detail: "Disfarce de agente" },
      { x: 22, y: 48, label: "Top Secret", detail: "Carimbado no processo" },
      { x: 40, y: 25, label: "Rabiscos vermelhos", detail: "Segredos por decifrar" },
      { x: 85, y: 48, label: "A lupa", detail: "Feita de cartão" }
    ]
  },
  {
    id: "sernormal",
    title: "Ser Diferente É Normal",
    artist: "Muna",
    age: 4,
    year: 2026,
    signature: "Muna",
    src: "assets/art/sernormal/photo.jpeg",
    w: 2000, h: 1390,
    bg: "#5b6f82",
    palette: ["#5b6f82", "#b88087", "#8d3030", "#513623", "#412330"],
    anim: "palitos",
    dots: [
      { x: 27, y: 50, label: "O ursinho", detail: "De orelhas redondas" },
      { x: 50, y: 36, label: "Cara amarela", detail: "Sorri de lado" },
      { x: 79, y: 25, label: "Orelhas roxas", detail: "Quase um coelho" },
      { x: 66, y: 94, label: "A frase", detail: "Ser diferente é normal" }
    ]
  },
  {
    id: "outono",
    title: "Duas Árvores de Outono",
    artist: "Muna",
    age: 4,
    year: 2026,
    signature: "Muna",
    src: "assets/art/outono/photo.jpeg",
    w: 2000, h: 1428,
    bg: "#6b4a34",
    palette: ["#6b4a34", "#6daa65", "#3d7544", "#4c874f", "#526046"],
    anim: "outono",
    dots: [
      { x: 24, y: 22, label: "Folha persistente", detail: "Pinceladas largas" },
      { x: 38, y: 62, label: "O tronco", detail: "Castanho até ao fundo" },
      { x: 82, y: 55, label: "Folha caduca", detail: "Já sem uma folha" },
      { x: 56, y: 95, label: "A assinatura", detail: "Com a data de hoje" }
    ]
  },
  {
    id: "floresta",
    title: "Na Floresta do Outono...",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel",
    src: "assets/art/floresta/photo.jpeg",
    w: 2000, h: 1500,
    bg: "#c9bc9f",
    palette: ["#c9bc9f", "#8b7455", "#3a2d22", "#9c4a44", "#6b4a34"],
    medium: "Cortiça, bolotas, cartão e plantas secas",
    anim: "floresta",
    dots: [
      { x: 26, y: 78, label: "A rolha deitada", detail: "Com chapéu de bolota nas pontas" },
      { x: 57, y: 68, label: "Bolota equilibrada", detail: "Com um pauzinho atravessado" },
      { x: 82, y: 80, label: "Duas bolotas", detail: "Lado a lado, em duas rolhas" },
      { x: 62, y: 92, label: "O título", detail: "Escrito à mão, em letras ocas" }
    ],
    views: [
      { label: "De cima" },
      { label: "Em ângulo", src: "assets/art/floresta/views/2.jpeg", w: 1500, h: 2000,
        dots: [
          { x: 46, y: 32, label: "Papel desenhado", detail: "Dentro da cúpula da bolota" },
          { x: 77, y: 17, label: "Bolotas em fila", detail: "Uma em cima da outra" },
          { x: 77, y: 40, label: "INVENTARTE", detail: "Com o nome do Miguel" },
          { x: 68, y: 67, label: "A rolha deitada", detail: "Vista pelo lado" }
        ] },
      { label: "Rente ao chão", src: "assets/art/floresta/views/3.jpeg", w: 2000, h: 1500,
        dots: [
          { x: 10, y: 59, label: "A cola", detail: "Segura a planta de pé" },
          { x: 52, y: 30, label: "Bolota com pau", detail: "O pauzinho espreita de lado" },
          { x: 60, y: 72, label: "A rolha deitada", detail: "De bolota em bolota" },
          { x: 50, y: 92, label: "O cartão", detail: "Ondulado por dentro" }
        ] },
      { label: "De frente", src: "assets/art/floresta/views/4.jpeg", w: 2000, h: 1500,
        dots: [
          { x: 46, y: 22, label: "Bolota equilibrada", detail: "Sobre uma rolha de pé" },
          { x: 63, y: 49, label: "Um desenho recortado", detail: "Com cara sorridente" },
          { x: 68, y: 68, label: "O título", detail: "Na Floresta do Outono..." },
          { x: 88, y: 45, label: "Duas rolhas", detail: "Com a marca do Douro" }
        ] }
    ]
  },
  {
    id: "outonomuna",
    title: "O Outono do Muna",
    artist: "Muna",
    age: 5,
    year: 2026,
    signature: "Muna",
    src: "assets/art/outonomuna/photo.jpeg",
    w: 2000, h: 1500,
    bg: "#8e7453",
    palette: ["#8e7453", "#a29a87", "#5f4017", "#3a2917", "#c8792f"],
    medium: "Cartão, rolhas, bolotas, plantas secas e desenhos",
    anim: "crescer",
    dots: [
      { x: 32, y: 77, label: "O cartão", detail: "É o chão do jardim" },
      { x: 66, y: 76, label: "O título", detail: "Na Floresta do Outono..." },
      { x: 79, y: 70.5, label: "INVENTARTE", detail: "Uma etiqueta no canto" }
    ],
    views: [
      { label: "A crescer" },
      { label: "De frente", src: "assets/art/outonomuna/views/2.jpeg", w: 2000, h: 1500,
        dots: [
          { x: 41, y: 13, label: "Um desenho", detail: "No alto da planta" },
          { x: 39, y: 62, label: "CUCU...", detail: "Escrito num cartão" },
          { x: 60, y: 59, label: "Cogumelos", detail: "Bolotas em cima de rolhas" },
          { x: 71, y: 78, label: "O título", detail: "Na Floresta do Outono..." }
        ] },
      { label: "Rente ao chão", src: "assets/art/outonomuna/views/3.jpeg", w: 2000, h: 1500,
        dots: [
          { x: 41, y: 40, label: "Duas rolhas", detail: "Com chapéu de bolota" },
          { x: 72, y: 38, label: "Cogumelo de pau", detail: "Uma bolota num pauzinho" },
          { x: 66, y: 58, label: "Um raminho", detail: "Com cascas secas" },
          { x: 64, y: 74, label: "O título", detail: "Escrito em letras ocas" }
        ] },
      { label: "Os cogumelos", src: "assets/art/outonomuna/views/4.jpeg", w: 2000, h: 1500,
        dots: [
          { x: 10, y: 30, label: "O raminho", detail: "Espetado no cartão" },
          { x: 29, y: 50, label: "Rolhas de vinho", detail: "Ainda com as letras" },
          { x: 77, y: 64, label: "INVENTARTE", detail: "Uma etiqueta no canto" },
          { x: 8, y: 80, label: "O cartão", detail: "Ondulado por dentro" }
        ] },
      { label: "A planta", src: "assets/art/outonomuna/views/5.jpeg", w: 1500, h: 2000,
        dots: [
          { x: 50, y: 12, label: "Um desenho", detail: "Preso lá no alto" },
          { x: 49, y: 48, label: "Um bicho", detail: "Pendurado num fio" },
          { x: 40, y: 64, label: "CUCU...", detail: "Um cartão a espreitar" }
        ] }
    ]
  },
  {
    id: "passaro",
    title: "O Pássaro",
    artist: "Manuel",
    age: 8,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/passaro/photo.jpeg",
    w: 2000, h: 1500,
    bg: "#6e8b91",
    palette: ["#6e8b91", "#dd4021", "#e56a1a", "#884511", "#f0cfae"],
    medium: "Carimbos de tinta e papel recortado",
    anim: "passaro",
    dots: [
      { x: 28, y: 51, label: "O tronco", detail: "Em papel castanho" },
      { x: 61, y: 35, label: "A neve", detail: "Carimbada, bola a bola" },
      { x: 92, y: 7, label: "Lá no alto", detail: "A neve vem do céu todo" },
      { x: 36.5, y: 96, label: "Pingos", detail: "A tinta também caiu" }
    ]
  },
  {
    id: "autoretratomuna",
    title: "Auto-Retrato",
    artist: "Muna",
    age: 5,
    year: 2026,
    signature: "Muna",
    src: "assets/art/autoretratomuna/photo.jpeg",
    w: 1406, h: 2000,
    bg: "#927043",
    palette: ["#927043", "#7a9d31", "#b3706b", "#bc7839", "#b7a55c"],
    anim: "risco",
    dots: [
      { x: 18, y: 6, label: "O título", detail: "Sou eu, desenhado por mim" },
      { x: 2, y: 1.8, label: "Um pionés", detail: "Um em cada canto" },
      { x: 20.6, y: 96.7, label: "A assinatura", detail: "Quem fez este desenho" },
      { x: 80.4, y: 96.3, label: "A data", detail: "Feito em novembro" }
    ]
  },
  {
    id: "autoretratoverde",
    title: "Auto-Retrato (todo verde)",
    artist: "Muna",
    age: 5,
    year: 2026,
    signature: "Muna \u00b7 \u00e0 maneira de Van Gogh",
    src: "assets/art/autoretratoverde/photo.jpeg",
    w: 1844, h: 2576,
    bg: "#6dc00c",
    palette: ["#6dc00c", "#00a314", "#b8df79", "#fff1b7", "#f7fd37"],
    anim: "sunflowers",
    medium: "Pastel de \u00f3leo",
    dots: [
      { x: 51, y: 30, label: "Cabelo", detail: "Verde-escuro, aos rabiscos" },
      { x: 56, y: 59, label: "Sorriso", detail: "Uma linha s\u00f3" },
      { x: 31, y: 58, label: "Rabisco branco", detail: "Com um ponto amarelo" },
      { x: 72, y: 50, label: "Outro branco", detail: "Do outro lado da cara" }
    ]
  },
  {
    id: "enfeitesnatal",
    title: "Enfeites de Natal",
    artist: "Muna",
    age: 5,
    year: 2026,
    signature: "Muna",
    src: "assets/art/enfeitesnatal/photo.jpeg",
    w: 1873, h: 2000,
    bg: "#a69b89",
    palette: ["#a69b89", "#3e7d40", "#104523", "#d87a32", "#aa4d50", "#483629"],
    medium: "Madeira pintada, joias e fio de juta",
    anim: "enfeites",
    dots: [
      { x: 52, y: 19, label: "A borboleta", detail: "Pendurada lá no alto da árvore" },
      { x: 36, y: 45, label: "Os caracóis", detail: "Três, cada um com a sua espiral" },
      { x: 72, y: 73, label: "Os girassóis", detail: "Dois, de pétalas de todas as cores" }
    ],
    views: [
      { label: "A árvore" },
      { label: "Caracol azul", src: "assets/art/enfeitesnatal/views/2.jpeg", w: 1500, h: 2000,
        dots: [
          { x: 33, y: 36, label: "O fio de juta", detail: "Passa pelo buraquinho" },
          { x: 50, y: 55, label: "A espiral", detail: "Verde, amarela e castanha" },
          { x: 28, y: 66, label: "Pintas vermelhas", detail: "Nas costas do caracol" },
          { x: 68, y: 70, label: "Três joias", detail: "Cor-de-rosa, na cauda" }
        ] },
      { label: "Caracol verde", src: "assets/art/enfeitesnatal/views/3.jpeg", w: 2000, h: 1698,
        dots: [
          { x: 76, y: 9, label: "Joia verde", detail: "Um olho a brilhar" },
          { x: 80, y: 36, label: "O sorriso", detail: "Pintado de vermelho" },
          { x: 35, y: 45, label: "A espiral", detail: "Desenhada a castanho" },
          { x: 62, y: 71, label: "Bolinhas azuis", detail: "Umas grandes, outras pequenas" }
        ] },
      { label: "Girassol amarelo", src: "assets/art/enfeitesnatal/views/4.jpeg", w: 2000, h: 1955,
        dots: [
          { x: 50, y: 52, label: "O miolo", detail: "Quadriculado a preto" },
          { x: 93, y: 49, label: "O fio de juta", detail: "Preso na pétala amarela" },
          { x: 51, y: 26, label: "Pétala preta", detail: "A mais escura de todas" },
          { x: 22, y: 50, label: "Pétala verde-água", detail: "Do lado esquerdo" },
          { x: 47, y: 84, label: "Pétala azul", detail: "Lá em baixo" }
        ] },
      { label: "Caracol das joias", src: "assets/art/enfeitesnatal/views/5.jpeg", w: 1500, h: 2000,
        dots: [
          { x: 27, y: 42, label: "Joia azul", detail: "Um olho a brilhar" },
          { x: 62, y: 57, label: "Uma estrela", detail: "No meio da espiral" },
          { x: 33, y: 66, label: "Muitas joias", detail: "Cada uma de sua cor" },
          { x: 82, y: 72, label: "Joias na cauda", detail: "Uma delas é vermelha" }
        ] },
      { label: "Borboleta", src: "assets/art/enfeitesnatal/views/6.jpeg", w: 2000, h: 1573,
        dots: [
          { x: 52, y: 40, label: "Olhos de brincar", detail: "Mexem quando abanamos" },
          { x: 55, y: 18, label: "O nó", detail: "O fio de juta atado" },
          { x: 78, y: 52, label: "Asa cor de laranja", detail: "Com amarelo e preto" },
          { x: 35, y: 80, label: "Asa roxa e rosa", detail: "Pintada às riscas" }
        ] }
    ]
  },
  {
    id: "aboboras",
    title: "As Abóboras do Miguel",
    artist: "Miguel",
    age: 6,
    year: 2026,
    signature: "Miguel Kusama",
    src: "assets/art/aboboras/photo.jpeg",
    w: 2109, h: 3000,
    bg: "#c55825",
    palette: ["#c55825", "#8e4d1a", "#23170a"],
    anim: "pintinhas",
    dots: [
      { x: 43, y: 37, label: "Abóbora gigante", detail: "Com uma mancha preta enorme" },
      { x: 34, y: 61, label: "As bolinhas", detail: "Desenhadas a lápis, uma a uma" },
      { x: 84, y: 64, label: "Pintas pretas", detail: "Como as da Yayoi Kusama" },
      { x: 80, y: 42, label: "A assinatura", detail: "Agora o Miguel é Kusama" }
    ],
    views: [
      { label: "Frente" },
      { label: "Verso", src: "assets/art/aboboras/views/2.jpeg", w: 2183, h: 3000,
        dots: [
          { x: 52, y: 14, label: "O nome dela", detail: "Yayoi Kusama, a pintora" },
          { x: 41, y: 41, label: "Abóbora amarela", detail: "Cheia de pintas pretas" },
          { x: 63, y: 50, label: "A bola gigante", detail: "Vermelha, pendurada no ar" },
          { x: 41, y: 64, label: "À beira-mar", detail: "Uma abóbora a ver o mar" }
        ] }
    ]
  },
  {
    id: "manuelpopart",
    title: "Manuel Pop-Art",
    artist: "Manuel",
    age: 8,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/manuelpopart/photo.jpeg",
    w: 1600, h: 1128,
    bg: "#82c945",
    palette: ["#82c945", "#ebd802", "#01adef", "#f97dc5", "#624120", "#215466"],
    medium: "Fotografias pintadas sobre papel de cor",
    anim: "troca",
    dots: [
      { x: 13.8, y: 11, label: "As espadas", detail: "Pintadas atrás do ninja" },
      { x: 95, y: 25, label: "Cor-de-rosa", detail: "Um fundo para cada um" },
      { x: 9, y: 66, label: "O amarelo", detail: "O papel ficou aos altos" }
    ]
  },
  {
    id: "maninhos",
    title: "Maninhos",
    artist: "Manuel",
    age: 8,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/maninhos/photo.jpeg",
    w: 1600, h: 1357,
    bg: "#665d4c",
    palette: ["#665d4c", "#c6b660", "#728c59", "#b37566"],
    medium: "Lápis de cor em papel quadriculado",
    anim: "chapeus",
    dots: [
      { x: 13.5, y: 9, label: "Os nomes", detail: "Muni, Miguel e Manuel" },
      { x: 36, y: 48, label: "A garrafa", detail: "A encher o copo" },
      { x: 91, y: 52, label: "A cadeira", detail: "Também está a sorrir" },
      { x: 53, y: 93, label: "Os sapatos", detail: "Com biquinhos por baixo" }
    ]
  },
  {
    id: "geometria",
    title: "Geometria",
    artist: "Manuel",
    age: 8,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/geometria/photo.jpeg",
    w: 778, h: 1111,
    bg: "#199f5b",
    palette: ["#199f5b", "#6fdfed", "#0628b8", "#f55637"],
    medium: "Lápis de cera",
    anim: "piruetas",
    dots: [
      { x: 14, y: 12, label: "As riscas", detail: "Umas ao lado das outras" },
      { x: 78, y: 40, label: "Azul claro", detail: "Riscado de um lado ao outro" },
      { x: 84, y: 12, label: "Bloco azul", detail: "Pintado com muita força" },
      { x: 35, y: 65, label: "Ziguezague", detail: "Cheio de bicos" }
    ]
  },
  {
    id: "aminhafamilia",
    title: "A Minha Família",
    artist: "Manuel",
    age: 8,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/aminhafamilia/photo.jpeg",
    w: 1199, h: 1268,
    bg: "#6278a7",
    palette: ["#6278a7", "#64a757", "#9196aa", "#548a69", "#70675f"],
    medium: "Marcador, papel pintado e uma mola",
    anim: "brincar",
    dots: [
      { x: 18.5, y: 28.5, label: "O título", detail: "Escrito letra a letra" },
      { x: 51, y: 28.5, label: "A mola", detail: "Segura o coração na parede" },
      { x: 12, y: 73, label: "A assinatura", detail: "MANUEL em letras grandes" },
      { x: 50, y: 85, label: "A frase", detail: "Gosta de brincar com todos" }
    ]
  },
  {
    id: "ninjago",
    title: "Ninjago",
    artist: "Manuel",
    age: 8,
    year: 2026,
    signature: "Manuel",
    src: "assets/art/ninjago/photo.jpeg",
    w: 1220, h: 699,
    bg: "#aea498",
    palette: ["#aea498", "#6a875b", "#be0f14", "#99aaa6", "#8b8781", "#5b2c20"],
    medium: "Lápis e lápis de cor",
    anim: "spinjitzu",
    dots: [
      { x: 49, y: 23.9, label: "O título", detail: "Letras cheias de bicos" },
      { x: 11, y: 35.3, label: "Linha azul", detail: "Atravessa a folha toda" },
      { x: 64.5, y: 36.4, label: "A espada", detail: "Sobe até lá acima" }
    ]
  },
  {
    id: "natal23",
    title: "Natal '23",
    artist: "Manuel",
    age: 5,
    year: 2023,
    signature: "Manuel",
    src: "assets/art/natal23/photo.jpeg",
    w: 1577, h: 1082,
    bg: "#934f56",
    palette: ["#934f56", "#83343a", "#416a5c", "#322c5c", "#cac1bc"],
    medium: "Lápis e canetas de cor",
    anim: "coracoes",
    dots: [
      { x: 20, y: 39, label: "São José", detail: "Todo vestido de verde" },
      { x: 54, y: 37, label: "O Menino", detail: "Deitado nas palhinhas" },
      { x: 73, y: 46, label: "Maria", detail: "Com o manto azul" },
      { x: 39, y: 67, label: "As palhinhas", detail: "Espetadas para todos os lados" }
    ]
  }
];

// Hallway sequence — order pieces appear on the wall.
window.HALLWAY_ORDER = [
  "miro", "vangogh", "warhol", "portrait", "matisse",
  "mbappe", "luna", "manuelfigure", "eraumavez", "diadamae", "clay",
  "portal", "casaaranhas",
  "rasgacola", "meiodemim", "maemargarida", "agentesecreto",
  "sernormal", "outono", "floresta", "outonomuna", "passaro",
  "autoretratomuna", "autoretratoverde", "enfeitesnatal",
  "aboboras", "manuelpopart", "maninhos", "geometria", "aminhafamilia",
  "ninjago", "natal23"
];
