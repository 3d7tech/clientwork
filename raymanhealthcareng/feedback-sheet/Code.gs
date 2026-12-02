/**
 * Rayman Healthcare Nigeria mockup - shared feedback store (Google Sheets).
 *
 * SETUP (one time, about 2 minutes):
 *  1. Create a new Google Sheet (e.g. "Rayman NG - Mockup Feedback").
 *  2. Extensions > Apps Script. Delete the sample code and paste this whole file. Save.
 *  3. Deploy > New deployment > type "Web app".
 *       Execute as: Me      Who has access: Anyone
 *     Click Deploy, authorise, and copy the Web app URL (ends in /exec).
 *  4. Paste that URL into SHEET_URL at the top of raymanhealthcareng/assets/feedback.js
 *     (and optionally the sheet's own link into SHEET_VIEW_URL), then commit.
 *
 * If you change this script later, use Deploy > Manage deployments > Edit > New version,
 * so the URL stays the same.
 */
const SHEET_NAME = "Feedback";
const COLS = ["id", "page", "pageTitle", "section", "sectionLabel", "type", "priority",
              "status", "name", "comment", "created", "updated", "deleted"];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight("bold").setBackground("#23262b").setFontColor("#ffffff");
    sh.setColumnWidth(COLS.indexOf("comment") + 1, 420);
  }
  return sh;
}

// Store everything as plain text and neutralise spreadsheet formulas.
function clean_(v) {
  let s = v == null ? "" : String(v).slice(0, 5000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const values = sheet_().getDataRange().getDisplayValues();
  const head = values.shift() || COLS;
  const items = values
    .filter(r => r[0])
    .map(r => Object.fromEntries(head.map((k, i) => [k, String(r[i] || "").replace(/^'/, "")])));
  return json_({ ok: true, items: items });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    const items = body.items || (body.item ? [body.item] : []);
    const sh = sheet_();
    sh.getRange("A:Z").setNumberFormat("@"); // keep dates/ids as text
    const ids = sh.getDataRange().getValues().map(r => String(r[0]));
    items.forEach(it => {
      if (!it || !it.id) return;
      const at = ids.indexOf(String(it.id));
      if (body.action === "delete") {
        if (at > 0) {
          sh.getRange(at + 1, COLS.indexOf("deleted") + 1).setValue("yes");
          sh.getRange(at + 1, COLS.indexOf("updated") + 1).setValue(new Date().toISOString());
        }
        return;
      }
      const row = COLS.map(k => clean_(it[k]));
      if (at > 0) sh.getRange(at + 1, 1, 1, COLS.length).setValues([row]);
      else { sh.appendRow(row); ids.push(String(it.id)); }
    });
    return json_({ ok: true, count: items.length });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
