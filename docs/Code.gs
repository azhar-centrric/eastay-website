/**
 * Eastay enquiries -> Google Sheet row + email notification.
 * Paste this into Extensions > Apps Script of the Google Sheet, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone).
 */

// Where the notification email goes.
var NOTIFY_EMAIL = "eastaygroup@gmail.com";
var SHEET_NAME = "Enquiries";
var HEADERS = ["Received (IST)", "Full name", "Phone", "Gender", "Status", "Preferred hostel", "Lead status", "Notes"];

var GENDERS = ["Male", "Female", "Prefer not to say"];
var STATUSES = ["Working Professional", "Student", "Other"];
var HOSTELS = ["Kakkanad", "Vennala", "Both", "Not Sure"];

function doPost(e) {
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    // Spam trap: real visitors never fill this hidden field. Pretend it worked.
    if (data.website) return reply_({ ok: true });

    var error = validate_(data);
    if (error) return reply_({ ok: false, error: error });

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      var sheet = getSheet_();
      var received = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy, hh:mm a");
      var row = [received, clean_(data.fullName), clean_(data.phone), data.gender, data.status, data.hostel, "New", ""];
      sheet.appendRow(row);
      // Keep the phone number as text so "+91..." is never turned into a formula or number.
      sheet.getRange(sheet.getLastRow(), 3).setNumberFormat("@").setValue(clean_(data.phone));
    } finally {
      lock.releaseLock();
    }

    // The row is saved. An email problem must not make the visitor think the enquiry failed.
    try {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: "New Eastay enquiry from " + clean_(data.fullName),
        body:
          "New enquiry from the Eastay website\n\n" +
          "Name: " + clean_(data.fullName) + "\n" +
          "Phone: " + clean_(data.phone) + "\n" +
          "Gender: " + data.gender + "\n" +
          "Status: " + data.status + "\n" +
          "Preferred hostel: " + data.hostel + "\n\n" +
          "It has also been added to the sheet.",
      });
    } catch (mailError) {
      console.error("Email failed: " + mailError);
    }

    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: "Server error" });
  }
}

// Opening the web app address in a browser shows this, which is a quick way to check the deployment.
function doGet() {
  return reply_({ ok: true, service: "Eastay enquiries" });
}

function validate_(d) {
  var name = clean_(d.fullName);
  var phone = clean_(d.phone);
  if (name.length < 2 || name.length > 100) return "Invalid name";
  if (!/^\+?[0-9\s\-()]+$/.test(phone)) return "Invalid phone";
  var digits = phone.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15) return "Invalid phone";
  if (GENDERS.indexOf(d.gender) === -1) return "Invalid gender";
  if (STATUSES.indexOf(d.status) === -1) return "Invalid status";
  if (HOSTELS.indexOf(d.hostel) === -1) return "Invalid hostel";
  return null;
}

// Trims and stops a value starting with = + - @ from being read as a spreadsheet formula.
function clean_(v) {
  var s = String(v == null ? "" : v).trim().slice(0, 200);
  return /^[=@]/.test(s) ? "'" + s : s;
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
