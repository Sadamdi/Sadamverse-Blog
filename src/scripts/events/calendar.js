// The real calendar in Jakarta (UTC+7, no daylight saving). cal() is what the city's stories ask ("is it Ramadan?"),
// seasonOf() in ../season.js builds the yearly themes on it. No DOM and no Event Book here, so the page can load it early
// and tests can run it in Node.
//
// Days are day numbers (days since 1 Jan 1970), so a date range can cross New Year without special cases.
const DAY = 864e5;
export const dayNo = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / DAY; // '2027-02-08' -> 20857
export const iso = n => new Date(n * DAY).toISOString().slice(0, 10);
export const dayAt = t => Math.floor((t + 7 * 36e5) / DAY); // the Jakarta day a timestamp falls in
const ymd = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;

// a preview (#season-2027-12-28) moves the site's clock to that day; the hour stays real
let shift = 0;
export const now = () => Date.now() + shift;
export const pretend = s => { shift = s ? (dayNo(s) - dayAt(Date.now())) * DAY : 0 };

// ---------- days of the Islamic year, by Hijri year. A table entry always wins; a year that is not here is calculated.
// 2027 is from the joint decree (SKB 3 Menteri), out on 15 September 2026. 2028 to 2030 are forecasts: put the decree's dates in
// every year when it is out.
// Ramadan is a full range, because it can start twice in one year (2030) and run over New Year.
const RAMADAN = {
  1447: ['2026-02-18', '2026-03-19'], 1448: ['2027-02-08', '2027-03-09'], 1449: ['2028-01-28', '2028-02-25'],
  1450: ['2029-01-16', '2029-02-13'], 1451: ['2030-01-06', '2030-02-04'],
};
const LEBARAN = { 1447: '2026-03-20', 1448: '2027-03-10', 1449: '2028-02-26', 1450: '2029-02-14', 1451: '2030-02-05' };
const ADHA = { 1447: '2026-05-27', 1448: '2027-05-17', 1449: '2028-05-05', 1450: '2029-04-24', 1451: '2030-04-13' };
const MUHARRAM = { 1449: '2027-06-06' };
const ISRA = { 1448: '2027-01-05', 1449: '2027-12-26' };
const MAULID = { 1449: '2027-08-15' };
const HIJRI = { ramadan: [9, 1, RAMADAN], lebaran: [10, 1, LEBARAN], adha: [12, 10, ADHA], muharram: [1, 1, MUHARRAM], isra: [7, 27, ISRA], maulid: [3, 12, MAULID] };

// Umm al-Qura from the browser itself. Without it (a very old browser) years outside the tables just show nothing.
let fmt;
const uq = n => {
  if (fmt === undefined) try {
    fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
    if (fmt.resolvedOptions().calendar !== 'islamic-umalqura') fmt = null;
  } catch { fmt = null }
  if (!fmt) return null;
  const p = {}; for (const x of fmt.formatToParts(n * DAY)) p[x.type] = parseInt(x.value, 10);
  return [p.year ?? p.relatedYear, p.month, p.day];
};
const H0 = dayNo('2026-06-16'), MON = 29.530588; // 1 Muharram 1448
function calculate(h, m, d) {
  let n = Math.round(H0 + ((h - 1448) * 12 + m - 1) * MON) + 14; // the middle of that month
  for (let i = 0; i < 4; i++) {
    const p = uq(n); if (!p) return null;
    const off = (p[0] - h) * 12 + p[1] - m;
    if (!off) return n - p[2] + d;
    n -= Math.round(off * MON);
  }
  return null;
}
const memo = {};
export function hijri(kind, h) {
  const k = kind + h; if (k in memo) return memo[k];
  const [m, d, table] = HIJRI[kind], t = table[h];
  return memo[k] = t ? dayNo(Array.isArray(t) ? t[0] : t) : calculate(h, m, d);
}
// this feast in the Hijri years around day n: usually one is near, and the caller looks at how far away each one is
export const around = (kind, n) => { const h = 1448 + Math.floor((n - H0) / (12 * MON)); return [h - 1, h, h + 1].map(x => hijri(kind, x)).filter(x => x != null) };

// ---------- days from tables; a year that is missing shows nothing
// Imlek is never taken from Intl's Chinese calendar: some versions are a day off in 2027 and 2030.
const IMLEK = ['2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11', '2033-01-31',
  '2034-02-19', '2035-02-08', '2036-01-28', '2037-02-15', '2038-02-04', '2039-01-24', '2040-02-12'].map(dayNo);
// Nyepi and Waisak: 2027 is from the decree. 2028 to 2030 are forecasts, each found in two or more sources that don't copy each
// other; put the decree's date in when that year's is out. Waisak is the day of the full moon in Indonesian time (WIB). In 2028
// and 2029 the moon is full soon after midnight there, so lists that count in UTC are a day early.
const NYEPI = ['2027-03-08', '2028-03-26', '2029-03-15', '2030-03-05'].map(dayNo);
const WAISAK = ['2027-05-20', '2028-05-09', '2029-05-28', '2030-05-17'].map(dayNo);
const DIWALI = ['2027-10-29', '2028-10-17', '2029-11-05', '2030-10-26'].map(dayNo);
const MOONFEST = ['2027-09-15', '2028-10-03', '2029-09-22', '2030-09-12'].map(dayNo);
// Days that need a table or a rule of their own. A date is only here when two sources give the same one; a missing year shows nothing.
const GALUNGAN = dayNo('2027-01-13'); // every 210 days, the pawukon year of Bali; Kuningan is ten days later
const KASADA = ['2027-05-21'].map(dayNo); // the park office of Bromo closes the caldera around it (20 to 23 May 2027) and says when, a year at a time
const HOLI = ['2028-03-11'].map(dayNo); // 2027 (22 or 23 March), 2029 and 2030: the sources are a day apart
const NOWRUZ = ['2027-03-21', '2028-03-20', '2029-03-20', '2030-03-21'].map(dayNo);
const HANUKKAH = ['2027-12-24', '2028-12-12', '2029-12-01', '2030-12-20'].map(dayNo); // the evening of the first candle
const EARTHHOUR = ['2027-03-20'].map(dayNo); // named year by year by its organiser; not always the last Saturday of March
// eclipses that can be seen from Indonesia, on the Jakarta date of their middle; the faint penumbral ones are left out
const SUNCLIPSE = ['2028-07-22'].map(dayNo), MOONCLIPSE = ['2028-07-07', '2028-12-31', '2029-12-21', '2030-06-16'].map(dayNo);
const GAMES = [['2028-07-14', '2028-07-30']].map(r => r.map(dayNo)); // the 2030 World Cup goes here once its full schedule is official
export const imlek = n => IMLEK.filter(d => Math.abs(d - n) < 60);

// Easter Sunday, Gregorian (Meeus/Jones/Butcher)
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114;
  return ymd(y, Math.floor(q / 31), q % 31 + 1);
}

// ---------- the flags of one day. Stories in events/packs/ use them by name (events/story.js CAL): never change what one means, add a new one.
const near = (n, days, from, to) => days.some(d => n - d >= from && n - d <= to);
function flags(n) {
  const z = new Date(n * DAY), y = z.getUTCFullYear(), m = z.getUTCMonth() + 1, d = z.getUTCDate(), s = iso(n).slice(5);
  const c = { n, y, m, d, dow: z.getUTCDay(), s }, leb = around('lebaran', n), es = easter(y);
  c.ramadan = around('ramadan', n).some(a => { const end = Math.min(...leb.filter(l => l > a)); return n >= a && n < end && end - a < 32 });
  c.takbiran = near(n, leb, -1, -1);
  c.mudik = near(n, leb, -7, -2);
  c.lebaran = near(n, leb, 0, 6);
  c.adha = near(n, around('adha', n), 0, 3);
  c.imlek = near(n, IMLEK, -1, 14); // through Cap Go Meh
  c.merdeka = m === 8 && d >= 10 && d <= 20; // lomba week around 17 Agustus
  c.sumpah = s === '10-28';
  c.kartini = s === '04-21';
  c.natal = m === 12 && d >= 24 && d <= 26;
  c.newyear = s >= '12-31' || s <= '01-01';
  c.geminid = m === 12 && d >= 12 && d <= 15;
  c.perseid = m === 8 && d >= 11 && d <= 13;
  c.rainy = m >= 11 || m <= 3;
  c.dry = m >= 6 && m <= 9;
  c.school = !(m === 7 && d <= 14) && !(m === 12 && d >= 20) && !c.lebaran;
  c.holiday = !c.school; // school break
  c.payday = d >= 25 || d <= 2; // gajian
  c.jumat = c.dow === 5;
  c.senin = c.dow === 1;
  c.ibu = s === '12-22'; // Hari Ibu
  c.guru = s === '11-25'; // Hari Guru
  c.pahlawan = s === '11-10'; // Hari Pahlawan
  c.batik = s === '10-02'; // Hari Batik
  c.anak = s === '07-23'; // Hari Anak
  c.valentine = s === '02-14';
  c.harbolnas = s === '12-12' || s === '11-11'; // big online sale days
  c.graduation = m === 6;
  c.newterm = m === 7 && d >= 13;
  c.exams = (m === 6 || m === 12) && d <= 14;
  c.durian = m === 12 || m <= 2;
  c.mango = m >= 9 && m <= 11;
  // added for the seasons: special days and mini days (season.js)
  c.leap = s === '02-29';
  c.nyepi = NYEPI.includes(n);
  c.ogoh = NYEPI.includes(n + 1); // the evening before Nyepi
  c.goodfriday = n === es - 2;
  c.easter = n === es;
  c.ascension = n === es + 39; // Kenaikan
  c.aprilfools = s === '04-01';
  c.songkran = m === 4 && d >= 13 && d <= 15;
  c.earthday = s === '04-22';
  c.waisak = WAISAK.includes(n);
  c.muharram = around('muharram', n).includes(n);
  c.isra = around('isra', n).includes(n);
  c.musicday = s === '06-21';
  c.games = GAMES.some(([a, b]) => n >= a && n <= b);
  c.moonlanding = s === '07-20';
  c.sysadmin = m === 7 && c.dow === 5 && d > 24; // last Friday of July
  c.cat = s === '08-08';
  c.programmer = n === ymd(y, 1, 256); // day 256 of the year
  c.moonfest = MOONFEST.includes(n);
  c.sakti = s === '10-01'; // Hari Kesaktian Pancasila
  c.diwali = DIWALI.includes(n);
  c.sale11 = s === '11-11';
  c.sale12 = s === '12-12';
  c.press = s === '02-09'; // Hari Pers Nasional
  c.womensday = s === '03-08';
  c.musiknas = s === '03-09'; // Hari Musik Nasional
  c.pi = s === '03-14';
  c.water = s === '03-22';
  c.backup = s === '03-31';
  c.malang = s === '04-01'; // the city's birthday
  c.spaceflight = s === '04-12';
  c.book = s === '04-23';
  c.labour = s === '05-01';
  c.hardiknas = s === '05-02'; // Hari Pendidikan Nasional
  c.passday = m === 5 && c.dow === 4 && d <= 7; // first Thursday of May
  c.harkitnas = s === '05-20'; // Hari Kebangkitan Nasional
  c.pancasila = s === '06-01'; // Hari Lahir Pancasila
  c.environment = s === '06-05';
  c.ocean = s === '06-08';
  c.koperasi = s === '07-12'; // Hari Koperasi
  c.emoji = s === '07-17';
  c.kebaya = s === '07-24'; // Hari Kebaya Nasional
  c.friendship = s === '07-30';
  c.hakteknas = s === '08-10'; // Hari Kebangkitan Teknologi Nasional
  c.pramuka = s === '08-14'; // Hari Pramuka
  c.maulid = around('maulid', n).includes(n);
  c.linux = s === '08-25';
  c.haornas = s === '09-09'; // Hari Olahraga Nasional
  c.peace = s === '09-21';
  c.coffee = s === '10-01';
  c.spaceweek = m === 10 && d >= 4 && d <= 10;
  c.tni = s === '10-05'; // Hari TNI
  c.ada = m === 10 && c.dow === 2 && d > 7 && d <= 14; // Ada Lovelace: second Tuesday of October
  c.santri = s === '10-22'; // Hari Santri
  c.internet = s === '10-29';
  c.ayah = s === '11-12'; // Hari Ayah
  c.fibonacci = s === '11-23';
  c.disability = s === '12-03';
  c.galungan = (n - GALUNGAN) % 210 === 0;
  c.kuningan = (n - GALUNGAN - 10) % 210 === 0;
  c.kasada = KASADA.includes(n);
  c.privacy = s === '01-28';
  c.womenscience = s === '02-11';
  c.stpatrick = s === '03-17';
  c.earthhour = EARTHHOUR.includes(n);
  c.nowruz = NOWRUZ.includes(n);
  c.holi = HOLI.includes(n);
  c.film = s === '03-30'; // Hari Film Nasional
  c.towel = s === '05-25';
  c.jakarta = s === '06-22'; // the city's birthday
  c.bhayangkara = s === '07-01'; // Hari Bhayangkara
  c.tanabata = s === '07-07';
  c.tani = s === '09-24'; // Hari Tani Nasional
  c.food = s === '10-16';
  c.listrik = s === '10-27'; // Hari Listrik Nasional
  c.muertos = s === '11-01' || s === '11-02';
  c.wayang = s === '11-07'; // Hari Wayang Nasional
  c.thanksgiving = m === 11 && c.dow === 4 && d > 21 && d < 29; // the fourth Thursday
  c.pohon = s === '11-28'; // Hari Menanam Pohon Indonesia
  c.nusantara = s === '12-13'; // Hari Nusantara
  c.hanukkah = near(n, HANUKKAH, 0, 7); // eight evenings
  c.sunclipse = SUNCLIPSE.includes(n);
  c.moonclipse = MOONCLIPSE.includes(n);
  return c;
}
let last = null;
export const calDay = n => last && last.n === n ? last : (last = flags(n));
export const cal = (t = now()) => ({ ...calDay(dayAt(t)), h: new Date(t + 7 * 36e5).getUTCHours() });
