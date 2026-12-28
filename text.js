const STOP = new Set(('a an and are as at be been but by can could did do does for from get got had has have he her his how i if in into is it its just me my no not now of on or our out she so some than that the their them then there they this to too up us was we were what when where which who will with would you your hello hi dear regards please thank thanks also any all about after before over since until while each both only more most very ' +
  'aber alle als am an auch auf aus bei beim bin bis bitte da damit das dass dem den der des die dies diese diesen dieser dieses doch du durch ein eine einen einem einer eines er es fur für guten tag hallo hat haben hatte ich ihr ihre ihren ihrer ihnen im in ist kann können könnten mehr mein mit nach nicht noch nur oder ohne pro seit sich sie sind so über um und uns unser unsere unseren unserem unserer vom von vor war waren was wenn wie wir wird wurde zu zum zur grüsse grüße freundliche sehr geehrte damen herren').split(' '));
export const strip = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
/** Very light suffix stripping that works acceptably for English and German. */
export const stem = (w) => (w.length > 5 ? w.replace(/(ungen|ing|ung|ern|ions|ion|ed|en|er|es|em|s|e|n)$/, '') : w.length > 4 ? w.replace(/(es|en|s|e)$/, '') : w);
export const words = (s) => strip(s).match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || [];
const STOP_N = new Set([...STOP].map(strip));
export const terms = (s) => words(s).filter((w) => w.length > 1 && !STOP_N.has(w)).map(stem);

const DE = new Set('der die das und ist nicht wir ich sie ein eine den dem mit auf für fur von zu im bei seit bitte uns unsere unser haben hat wird werden nach wie kann können konnen über uber auch oder einen einem sich es zum zur keine noch dass guten tag sehr geehrte'.split(' '));
const EN = new Set('the and is not we i you a an of to in for with on at our us have has are be this that it from please hello was were they them will can could which when how your my as but or by'.split(' '));
export function detectLanguage(text) {
  const w = text.toLowerCase().match(/[\p{L}]+/gu) || [];
  let de = 0, en = 0;
  for (const x of w) { if (DE.has(x)) de++; if (EN.has(x)) en++; }
  if (/[äöüß]/i.test(text)) de += 2;
  if (!de && !en) return { code: 'en', confidence: 0.5 };
  return { code: de > en ? 'de' : 'en', confidence: Math.min(0.99, 0.5 + Math.abs(de - en) / (de + en) / 2) };
}
