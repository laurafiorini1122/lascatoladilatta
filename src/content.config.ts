// Schema dei volumi: ogni file in src/content/volumi/ descrive un quaderno.
// Se manca un campo o un testo supera la lunghezza consentita, la costruzione
// del sito si ferma con un errore che dice quale file e quale campo correggere.
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const immagine = z.object({
  // percorso dentro la cartella materiali, usato solo dallo script delle immagini
  sorgente: z.string(),
  alt: z.string().min(10),
});

const volumi = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/volumi' }),
  schema: z.object({
    titolo: z.string(),
    ordine: z.number().int(),
    sottotitolo: z.string(),
    seo: z.object({
      titolo: z.string().max(60),
      descrizione: z.string().max(155),
    }),
    retro: z.array(z.string()).min(1),
    giochi: z.array(z.string()).length(15),
    // vuoto finché il libro non è pubblicato: la pagina dice "Presto su Amazon"
    amazon: z.union([z.literal(''), z.url()]),
    immagini: z.object({
      copertina: immagine,
      disegno: immagine.extend({ didascalia: z.string() }),
    }),
  }),
});

// Spunti per disegnare: i gruppi (nel loro ordine) e uno spunto per voce.
// Per aggiungere uno spunto basta aggiungere una voce in spunti/spunti.json;
// un gruppo compare nella pagina solo se ha almeno uno spunto.
const gruppi = defineCollection({
  loader: file('./src/content/spunti/gruppi.json'),
  schema: z.object({
    titolo: z.string(),
    quaderni: z.array(z.string()).min(1),
  }),
});

const spunti = defineCollection({
  loader: file('./src/content/spunti/spunti.json'),
  schema: z.object({
    gruppo: reference('gruppi'),
    pagina: z.number().int().positive(),
    quaderni: z.array(z.string()).min(1),
    titolo: z.string(),
    // il titoletto stampato sulla pagina del quaderno, per esempio "Rifalla"
    titoletto: z.string(),
    frase: z.string(),
    // percorsi dentro public/
    pdf: z.string().startsWith('/spunti/'),
    anteprima: z.object({
      file: z.string().startsWith('/immagini/spunti/'),
      larghezza: z.number().int(),
      altezza: z.number().int(),
    }),
  }),
});

export const collections = { volumi, gruppi, spunti };
