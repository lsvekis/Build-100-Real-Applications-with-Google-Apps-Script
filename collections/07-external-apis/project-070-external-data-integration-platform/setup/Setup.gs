/**
 * Optional setup for Project 70. Creates the Sources sheet with three
 * working sources and one fictional example. It never stores an API key:
 * add keys yourself in Project Settings → Script Properties.
 */
function setupPlatform() {
  const ss = SpreadsheetApp.getActive();
  if (ss.getSheetByName("Sources")) {
    console.log("Setup skipped: Sources already exists.");
    return 0;
  }
  const sh = ss.insertSheet("Sources");
  sh.getRange(1, 1, 5, 10).setValues([
    ["Name", "Enabled", "URL", "Records Path", "Key Field", "Rules", "Mapping", "Target Sheet", "Cache Minutes", "Auth"],
    ["Users", true, "https://jsonplaceholder.typicode.com/users", "", "id", "id:number, name:text, email:text", "ID=id; Name=name; City=address.city", "Users", 60, "none"],
    ["Todos", true, "https://jsonplaceholder.typicode.com/todos", "", "id", "id:number, title:text, completed:boolean", "ID=id; Task=title; Done=completed", "Todos", 30, "none"],
    ["Places", false, "https://geocoding-api.open-meteo.com/v1/search?name=Toronto&count=3", "results", "id", "id:number, name:text, latitude:number, longitude:number", "ID=id; Place=name; Lat=latitude; Lng=longitude; Country=country", "Places", 360, "none"],
    ["Orders", false, "https://api.example.com/v1/orders", "data", "id", "id:number, customer.name:text, total:number", "Order=id; Customer=customer.name; Total=total", "Orders", 0, "header:X-Api-Key"],
  ]);
  sh.setFrozenRows(1);
  console.log("Created Sources. Orders is a fictional example (api.example.com): point it at your own API and add API_KEY_ORDERS in Script Properties before enabling it.");
  return 1;
}
