/**
 * Optional setup for Project 78. Creates a practice notes Doc with two topics
 * and stores its ID in Script Properties as STUDY_DOC_ID. It never stores a key.
 */
function setupStudy() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty("STUDY_DOC_ID")) {
    console.log("Setup skipped: STUDY_DOC_ID is already set.");
    return 0;
  }
  const doc = DocumentApp.create("Practice study notes");
  const body = doc.getBody();
  body.appendParagraph("The water cycle").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph("Water evaporates from oceans and lakes when the sun heats it.");
  body.appendParagraph("Water vapour cools and condenses into clouds.");
  body.appendParagraph("Cell respiration").setHeading(DocumentApp.ParagraphHeading.HEADING1);
  body.appendParagraph("Cell respiration releases energy from glucose.");
  body.appendParagraph("It happens mainly in the mitochondria.");
  doc.saveAndClose();
  props.setProperty("STUDY_DOC_ID", doc.getId());
  console.log("Created Practice study notes and saved its ID as STUDY_DOC_ID. Write one heading per topic in your own notes.");
  return 1;
}
