/**
 * Terreno – Ricevute: servizio di invio email automatico.
 *
 * Gira nell'account Gmail dell'associazione (Google Apps Script).
 * Riceve dall'app la ricevuta in PDF e la spedisce al destinatario
 * dalla Gmail dell'associazione. Le email inviate restano in "Inviati".
 *
 * Mittente: EMAIL_MITTENTE (amministrazione@terrenocyclingtherapy.com).
 * Lo script va creato accedendo a Google con quell'indirizzo, oppure con
 * una Gmail che lo abbia come alias in "Invia messaggio come".
 *
 * Configurazione (una volta sola):
 *  1. Impostazioni progetto (icona ingranaggio) → Proprietà script →
 *     aggiungi la proprietà  CODICE  con il codice dell'associazione.
 *  2. Esegui una volta la funzione "autorizza" e accetta i permessi.
 *  3. Esegui il deployment come "App web":
 *       Esegui come: Me    ·    Chi ha accesso: Chiunque
 *     e copia l'URL che finisce con /exec nell'app (Impostazioni → Invio automatico).
 */

const MITTENTE = 'Terreno Cycling Therapy';   // nome mostrato come mittente
const EMAIL_MITTENTE = 'amministrazione@terrenocyclingtherapy.com'; // indirizzo da cui partono le ricevute
const LIMITE_GIORNALIERO = 1000;                // Google Workspace: fino a 1500 email al giorno

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const codice = norm(props.getProperty('CODICE'));
    if (!codice || norm(d.code) !== codice) return risposta({ ok: false, error: 'codice' });

    if (d.ping) {
      const m = mittente();
      if (!m) return risposta({ ok: false, error: 'mittente' });
      return risposta({ ok: true, quota: MailApp.getRemainingDailyQuota(), from: m });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.to || '')) return risposta({ ok: false, error: 'email' });
    if (!d.pdf) return risposta({ ok: false, error: 'allegato mancante' });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const chiave = 'invii_' + Utilities.formatDate(new Date(), 'Europe/Rome', 'yyyyMMdd');
      const inviati = Number(props.getProperty(chiave) || 0);
      if (inviati >= LIMITE_GIORNALIERO) return risposta({ ok: false, error: 'limite' });

      const nomeFile = String(d.filename || 'ricevuta.pdf').replace(/[^\w.\-]+/g, '_');
      const pdf = Utilities.newBlob(Utilities.base64Decode(d.pdf), 'application/pdf', nomeFile);
      const m = mittente();
      if (!m) return risposta({ ok: false, error: 'mittente' });
      const opz = { attachments: [pdf], name: MITTENTE, replyTo: EMAIL_MITTENTE };
      if (m !== account()) opz.from = m;   // invio tramite alias "Invia come"
      GmailApp.sendEmail(d.to, String(d.subject || 'Ricevuta').slice(0, 200), String(d.body || ''), opz);
      props.setProperty(chiave, String(inviati + 1));
    } finally {
      lock.releaseLock();
    }
    return risposta({ ok: true });
  } catch (err) {
    return risposta({ ok: false, error: String(err && err.message || err) });
  }
}

function doGet() {
  return risposta({ ok: true, servizio: 'ricevute-terreno' });
}

/** Da eseguire una volta dall'editor per concedere i permessi Gmail. */
function autorizza() {
  Logger.log('Email ancora inviabili oggi: ' + MailApp.getRemainingDailyQuota());
  const m = mittente();
  Logger.log(m ? 'OK: le ricevute partiranno da ' + m
               : 'ATTENZIONE: questo account (' + account() + ') non può inviare come ' + EMAIL_MITTENTE +
                 '. Accedi con ' + EMAIL_MITTENTE + ' oppure aggiungilo in Gmail → Impostazioni → Account → "Invia messaggio come".');
}

/** Account Google che esegue lo script. */
function account() {
  return String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
}

/** Indirizzo da usare come mittente, o '' se l'account non può usarlo. */
function mittente() {
  const voluto = EMAIL_MITTENTE.toLowerCase();
  if (account() === voluto) return voluto;
  const alias = GmailApp.getAliases().map(a => a.toLowerCase());
  return alias.indexOf(voluto) >= 0 ? voluto : '';
}

function norm(v) {
  return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function risposta(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
