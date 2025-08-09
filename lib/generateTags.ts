
import { STOP, tokens, bigrams, trigrams, normalize, unique } from './text'

async function getSuggest(q: string, hl='en', gl='US') {
  const res = await fetch(`/api/suggest?q=${encodeURIComponent(q)}&hl=${hl}&gl=${gl}`, { cache: 'no-store' });
  const data = await res.json() as { suggestions: string[] };
  return data.suggestions ?? [];
}
async function getVideoCandidates(q: string, hl='en', gl='US') {
  const res = await fetch(`/api/videos?q=${encodeURIComponent(q)}&hl=${hl}&gl=${gl}`, { cache: 'no-store' });
  const data = await res.json() as { candidates?: { term:string, score:number }[] };
  return data.candidates ?? [];
}

export async function generateTags({ title, count = 18, hl='en', gl='US' }:{title:string,count?:number,hl?:string,gl?:string}) {
  const titleWords = tokens(title).filter(w=>!STOP.has(w));
  const titleSet = new Set(titleWords);
  const grams = unique([...bigrams(titleWords), ...trigrams(titleWords)]);

  const [suggMain, suggGrams, mined] = await Promise.all([
    getSuggest(title, hl, gl),
    Promise.all(grams.slice(0,6).map(g => getSuggest(g, hl, gl))).then(a => a.flat()),
    getVideoCandidates(title, hl, gl)
  ]);

  const keepSuggest = (s:string) => tokens(s).some(x => titleSet.has(x));

  const scores = new Map<string, number>();
  const bump = (t:string, s:number) => {
    const x = normalize(t);
    if (!x) return;
    const wc = x.split(' ').length;
    if (wc>3) return;
    scores.set(x, (scores.get(x)||0) + s);
  };

  titleWords.forEach(w => bump(w, 0.2));
  suggMain.filter(keepSuggest).forEach(s => bump(s, 2.4));
  suggGrams.filter(keepSuggest).forEach(s => bump(s, 1.8));
  mined.forEach(({term, score}) => bump(term, score));

  const ranked = Array.from(scores.entries())
    .filter(([t]) => t.length>=2)
    .sort((a,b)=> b[1]-a[1])
    .map(([t])=>t);

  const out:string[]=[]; const seen=new Set<string>();
  for (const t of ranked) {
    if (out.length>=count) break;
    if (!seen.has(t)) { seen.add(t); out.push(t); }
  }
  return out;
}
