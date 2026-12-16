# Entrada de nova obra — Como funciona

Esta pasta é a **bandeja de entrada** do museu. Para adicionar uma nova obra:

## O caminho mais simples: /FMBART_Museu

No Claude Code, escreve **`/FMBART_Museu`**. Pergunta se queres acrescentar uma obra ou fazer um
álbum e guia-te com perguntas curtas. Só tens de guardar a foto (e o áudio, se houver) na
**bandeja `intake/nova/`**, com o nome que tiverem. O Claude dá-lhes nome, arruma cada ficheiro
no seu lugar e deixa a bandeja vazia. Nada do que está na bandeja vai para o git.

## O caminho curto: o programa "Nova obra"

Faz duplo clique em **`Nova obra.cmd`**, na pasta do projeto (ou corre `npm run intake`). Abre
uma página no browser, com quatro passos:

1. **Ficheiros**: arrasta ou escolhe a foto (também HEIC do iPhone) e, se houver, o áudio.
2. **Recorte**: arrasta os pontos dos lados para cortar, ou um canto para endireitar. Quando o caso
   é claro (uma folha ou um objeto sobre o chão ou a parede), o recorte já vem sugerido: confirma-o
   ou carrega em **Usar a foto inteira**.
3. **Sobre a obra**: quem fez, quando, e a história dela. Carrega em **Preparar a obra**.
4. **Ver e aprovar**: a obra aparece como vai ficar no museu, com a moldura, a animação, os pontos
   e o áudio. Podes mudar o que quiseres em **Ajustar** ou pedir nova proposta. Depois
   **Aprovar e publicar no museu** ou **Rejeitar**.

Para propor o título, as cores, a animação, a moldura e os pontos, o programa **envia a foto ao
Claude**, com a sessão do Claude Code deste computador. Se a sessão tiver expirado, corre
`claude auth login` num terminal e carrega em **Tentar outra vez**.

**Aprovar publica**: a obra entra no museu e é enviada para o site público. Sem a caixa **Enviar já
para o site**, fica só neste computador. **Rejeitar** não apaga nada: os ficheiros vão para
`intake/rejeitadas/`. As animações do programa são as que servem qualquer desenho; para uma feita à
medida, pede ao Claude Code.

Se cortares a foto, o álbum impresso usa também a versão cortada, e o ficheiro intocado fica em
`album/originais/intactas/`. Os passos abaixo são o caminho manual, para quando preferires.

---

---

## Passo 1 — Preparar a foto

Tira (ou escolhe) a foto da obra e dá-lhe um nome lowercase e hifenizado:

- Padrão: `<artista>-<substantivo-curto>.jpeg` (ou `.jpg`, `.png`)
- Exemplos: `miguel-gato-cubista.jpeg`, `muna-borboleta.jpeg`

Guarda o ficheiro nesta pasta (`intake/`). Se tens uma descrição em áudio, guarda-a também aqui com o mesmo nome base (`miguel-gato-cubista.mp3`). **Não precisas de fazer mais nada com a foto** —
o Claude Code trata da otimização automaticamente quando processar a entrada. A foto original,
sem mexer, fica guardada em `album/originais/` (fora do git) para o álbum impresso.

> **iPhone (HEIC)?** O formulário aceita HEIC. Neste caminho manual, exporta como JPEG antes de copiar:
> nas Fotos do iPhone escolhe "Partilhar → ficheiro" e seleciona JPEG.
> Ou usa [heictojpg.com](https://heictojpg.com).

---

## Passo 2 — Preencher o formulário

1. Duplica o ficheiro `TEMPLATE.md` e dá-lhe o mesmo nome base da foto:
   - Foto: `miguel-gato-cubista.jpeg` → Formulário: `miguel-gato-cubista.md`
2. Preenche os campos do cabeçalho (entre `---`) e as secções de texto abaixo.
3. Guarda.

---

## Passo 4 — Pedir ao Claude Code para processar

No Claude Code, diz simplesmente:

> Processa a entrada `miguel-gato-cubista`

O Claude vai:
1. Ler a foto e o formulário desta pasta
2. Analisar as dimensões e amostrar as cores dominantes
3. Criar a entrada em `art-data.js` (título, paleta, animação, pontos de descoberta)
4. Arrumar a foto em `assets/art/<id>/photo.jpeg` (e o áudio, se houver, em `assets/art/<id>/audio.mp3`), e dar à foto original em `album/originais/` o nome da obra
5. Arquivar o formulário em `intake/processed/`
6. Mostrar o diff para aprovação antes de fazer commit

---

## O que o Claude decide por ti

| Campo | Quem decide |
|---|---|
| `bg` e `palette` | Claude (amostra pixels reais) |
| `anim` | Claude (escolhe da lista existente, ou inventa se nenhuma servir) |
| `dots` | Claude (3–4 pontos, coordenadas em percentagem) |
| `signature` | Claude (segue o padrão do ART_GUIDE §4) |
| `w` / `h` | Claude (lê do ficheiro otimizado) |
| Posição no corredor | Final da fila — podes pedir outra posição |

---

> Ficheiros nesta pasta não são servidos pelo Vercel (`.vercelignore`).
> A pasta `intake/processed/` guarda os formulários já tratados como memória histórica.
