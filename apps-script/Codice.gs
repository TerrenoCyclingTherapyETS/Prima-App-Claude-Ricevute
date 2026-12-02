/**
 * Terreno – Ricevute: servizio di invio email automatico.
 *
 * Gira nell'account Gmail dell'associazione (Google Apps Script).
 * Riceve dall'app la ricevuta in PDF e la spedisce al destinatario
 * dalla Gmail dell'associazione. Le email inviate restano in "Inviati".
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
const LIMITE_GIORNALIERO = 90;                  // Gmail gratuito: circa 100 email al giorno

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const codice = norm(props.getProperty('CODICE'));
    if (!codice || norm(d.code) !== codice) return risposta({ ok: false, error: 'codice' });

    if (d.ping) return risposta({ ok: true, quota: MailApp.getRemainingDailyQuota() });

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
      GmailApp.sendEmail(d.to, String(d.subject || 'Ricevuta').slice(0, 200), String(d.body || ''), {
        attachments: [pdf],
        name: MITTENTE
      });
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
  GmailApp.getAliases();
}

function norm(v) {
  return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function risposta(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
