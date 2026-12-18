/**
 * Optional setup for Project 67: creates Endpoints with three checks of
 * JSONPlaceholder (a free practice API). Add your own APIs below them.
 */
function setupEndpoints() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Endpoints")) {
    console.log("Setup skipped: Endpoints already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Endpoints");
  sh.getRange(1, 1, 4, 4).setValues([
    ["Name", "URL", "Shape", "Fields"],
    ["Users", "https://jsonplaceholder.typicode.com/users", "list", "id:number, name:text, email:text, address.city:text"],
    ["Todos", "https://jsonplaceholder.typicode.com/todos", "list", "id:number, title:text, completed:boolean"],
    ["First post", "https://jsonplaceholder.typicode.com/posts/1", "object", "id:number, title:text, body:text"],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Endpoints. Run checkEndpoints() next.");
  return 3;
}
