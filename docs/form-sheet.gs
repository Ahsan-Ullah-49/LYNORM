/**
 * Receives messages from the contact form and adds each one as a row.
 * Paste it into Extensions > Apps Script of the Google Sheet. See docs/setup-guide.md, section 3.
 * @OnlyCurrentDoc keeps the script away from every other file of the account.
 * Script properties: SECRET (needed), NOTIFY (an address that gets an email per message, optional).
 */
var KEYS = ["at", "name", "email", "phone", "topic", "call", "message", "page", "id"];

function doPost(e) {
  var out = function (ok) {
    return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(
      ContentService.MimeType.JSON,
    );
  };
  try {
    var d = JSON.parse(e.postData.contents);
    var props = PropertiesService.getScriptProperties();
    var secret = props.getProperty("SECRET");
    if (!secret || d.secret !== secret) return out(false);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(KEYS);
    sheet.appendRow(
      KEYS.map(function (k) {
        // The mark in front keeps it text: a phone number keeps its zero and no formula can run.
        var v = String(d[k] || "").slice(0, 5000);
        return v && v.charAt(0) !== "'" ? "'" + v : v;
      }),
    );
    // The site says "false" in a flood. The row is kept, the inbox is left alone.
    if (d.notice !== "false") tell(props.getProperty("NOTIFY"), d);
    return out(true);
  } catch (err) {
    console.error("Not saved: " + err.name);
    return out(false);
  }
}

/** The row is saved by now, so a problem with the email must not reach the visitor. */
function tell(to, d) {
  if (!to) return;
  try {
    var line = function (k) {
      return String(d[k] || "").replace(/^'/, "");
    };
    // Google allows a number of emails a day. The last one says that notices stop.
    var each = to.split(",").length,
      left = MailApp.getRemainingDailyQuota();
    if (left < each) return;
    if (left < each * 2) {
      MailApp.sendEmail({
        to: to,
        subject: "LYNORM website: notices are paused",
        body: "The email limit of Google for today is used up. New messages are in the Google Sheet.",
      });
      return;
    }
    var mail = {
      to: to,
      replyTo: line("email"),
      subject: "LYNORM website: " + line("topic") + ", " + line("name"),
      body:
        "Name: " + line("name") +
        "\nEmail: " + line("email") +
        "\nPhone or WhatsApp: " + (line("phone") || "not given") +
        "\nWants a call: " + (line("call") === "true" ? "yes" : "no") +
        "\n\n" + line("message") +
        "\n\nReference " + line("id"),
    };
    try {
      MailApp.sendEmail(mail);
    } catch (err) {
      // An address Google does not accept for replies must not cost the notice.
      delete mail.replyTo;
      MailApp.sendEmail(mail);
    }
  } catch (err) {
    console.error("No email notice: " + err.name);
  }
}

/** Run this once in the editor. It asks for the permissions and sends a test to NOTIFY. */
function setup() {
  var to = PropertiesService.getScriptProperties().getProperty("NOTIFY");
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].getLastRow();
  if (to) MailApp.sendEmail(to, "LYNORM website: test", "Notices from the contact form reach you.");
}
