// Panorama 12 – nät: felrapporten. En kort text som spelaren kopierar med ett tryck och skickar när något krånglar.
// Den innehåller aldrig länkens nyckel, rummets kod eller några nätadresser. Ren text utan webbläsare (tester/nat.test.mjs).

// Kort om webbläsaren: sorts apparat, systemets version och webbläsare. Inget annat ur webbläsarens långa namn tas med.
export function kortWebblasare(ua) {
  ua = String(ua || ''); const hitta = re => (re.exec(ua) || [])[1] || '';
  const apparat = hitta(/(iPhone|iPad|Android|Macintosh|Windows|Linux)/) || 'okänd apparat', os = hitta(/(?:iPhone OS|CPU OS|Android|Mac OS X) ([\d_.]+)/).replace(/_/g, '.').split('.').slice(0, 2).join('.');
  const app = hitta(/(FBAN|FBAV|FB_IAB|Instagram|Messenger|WhatsApp|Line|Snapchat|GSA|LinkedInApp|Twitter|TikTok)/);
  const wb = /Edg/.test(ua) ? 'Edge ' + hitta(/Edg\w*\/(\d+)/) : /CriOS|Chrome/.test(ua) ? 'Chrome ' + hitta(/(?:CriOS|Chrome)\/(\d+)/) : /FxiOS|Firefox/.test(ua) ? 'Firefox ' + hitta(/(?:FxiOS|Firefox)\/(\d+)/)
    : /Safari/.test(ua) ? 'Safari ' + hitta(/Version\/(\d+)/) : /AppleWebKit/.test(ua) ? 'en apps inbyggda visare' : 'okänd webbläsare';
  return apparat + (os ? ' ' + os : '') + ', ' + wb.trim() + (app ? ', inne i en app (' + app + ')' : '');
}
// Det som ändå skulle kunna likna en adress eller en länk tas bort, vad som än har hamnat i loggen.
const tvatta = rad => String(rad).replace(/https?:\/\/\S+/g, '[länk]').replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '[adress]').replace(/\b(?:[0-9a-f]{1,4}:){3,}[0-9a-f:]*\b/gi, '[adress]');
// d = { version, vard, vag, mellan, lage: { lage, text, typ }, versionsfel, matning, kandidater, motKandidater, match, poang: { jag, mot }, slut, syns, online, ua, logg: [[sekunder, text, antal, senast]] }
export function byggRapport(d) {
  const l = d.lage || {};
  return ['Panorama 12 – felrapport (' + d.version + ')',
    'Roll: ' + (d.vard ? 'värd (bjöd in)' : 'gäst (inbjuden)') + ' · väg: ' + d.vag + ' · reservserver: ' + (d.mellan ? 'på' : 'av'),
    'Läge nu: ' + l.lage + (l.text ? ': ' + l.text : '') + (l.typ ? ' (' + l.typ + ')' : '') + (d.versionsfel ? ' · ' + d.versionsfel : ''),
    'Mätning: ' + String(d.matning || '').replace(/\n/g, ' · '),
    'Egna vägar: ' + (d.kandidater || 'inga än') + ' · motspelarens: ' + (d.motKandidater || 'okänt'),
    'Duell: match ' + d.match + ', ställning ' + d.poang.jag + '–' + d.poang.mot + ', ' + (d.slut ? 'slut' : 'pågår'),
    'Sidan syns: ' + (d.syns ? 'ja' : 'nej') + ' · nät enligt telefonen: ' + (d.online ? 'på' : 'av'),
    'Webbläsare: ' + kortWebblasare(d.ua),
    'Händelser (sekunder efter att sidan öppnades):', ...(d.logg || []).map(([t, x, n, t2]) => '  ' + Number(t).toFixed(1) + '  ' + x + (n > 1 ? '  (' + n + ' gånger, senast ' + Number(t2).toFixed(1) + ')' : ''))].map(tvatta).join('\n');
}
