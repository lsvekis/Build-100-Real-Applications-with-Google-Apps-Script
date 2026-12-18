/**
 * Optional setup for Project 39. Creates, only if missing, the Event,
 * Participants and Event Templates sheets with an example event two weeks
 * from today and your own address as the only participant. Nothing is sent.
 */
function setupEvent() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const me = Session.getEffectiveUser().getEmail();
  const now = new Date();
  const inDays = n => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n);
  const sheets = {
    "Event": [["Setting", "Value"], ["Event Name", "Practice Workshop"], ["Date", inDays(14)], ["Time", "2:00 p.m."], ["Location", "Online"], ["Organizer", "Your name"], ["RSVP By", inDays(10)], ["Reminder Days", 2]],
    "Participants": [["Name", "Email", "Status", "Invitation Draft", "Confirmation Draft", "Reminder Draft", "Notes"], ["Practice Person", me, "", "", "", "", ""]],
    "Event Templates": [["Type", "Subject", "Body"],
      ["Invitation", "You're invited: {{Event}} on {{Date}}", "Hi {{First Name}},\n\nYou're invited to {{Event}} on {{Date}} at {{Time}}, {{Location}}.\n\nPlease reply by {{RSVP By}}.\n\n{{Organizer}}"],
      ["Confirmation", "Confirmed: {{Event}} on {{Date}}", "Hi {{First Name}},\n\nThanks for confirming. See you on {{Date}} at {{Time}}, {{Location}}.\n\n{{Organizer}}"],
      ["Reminder", "Reminder: {{Event}} {{When}}", "Hi {{First Name}},\n\n{{Event}} is {{When}}, {{Date}} at {{Time}}, {{Location}}.\n\n{{Organizer}}"]]
  };
  const created = [];
  Object.keys(sheets).forEach(name => {
    if (ss.getSheetByName(name)) return;
    const rows = sheets[name];
    ss.insertSheet(name).getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    created.push(name);
  });
  console.log(created.length ? "Created " + created.join(", ") + "." : "Setup skipped: everything already exists.");
  return created.length ? "created" : "skipped";
}
