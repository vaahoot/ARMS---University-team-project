const ENDPOINT = "/restaurantTables";

async function loadTables() {
    
    const response = await fetch(ENDPOINT);
    const data = await response.json();
    
    console.log(data);

}
loadTables();
