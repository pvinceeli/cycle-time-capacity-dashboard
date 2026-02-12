let allData = [];
let currentMode = "CYCLE TIME ";

const excelInput = document.getElementById("excelInput");
const productGroupSelect = document.getElementById("productGroup");
const modelSelect = document.getElementById("model");
const machineTypeSelect = document.getElementById("machineType");
const themeToggle = document.getElementById("darkMode");

excelInput.addEventListener("change", handleFiles);
const toggleButton = document.getElementById("toggleSidebar");
const sidebar = document.getElementById("sidebar");

toggleButton.addEventListener("click", () => {
  const isCollapsed = sidebar.classList.toggle("collapsed");
  toggleButton.textContent = isCollapsed ? "▶" : "◀";
});

themeToggle.addEventListener("change", () => {
    document.body.classList.toggle("dark", themeToggle.checked);
});


function handleFiles(event) {
    const files = event.target.files;
    allData = [];

    Array.from(files).forEach(file => {
        const reader = new FileReader();

        reader.onload = function (e) {
	    
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const sheet = workbook.Sheets["test"];
            const jsonData = XLSX.utils.sheet_to_json(sheet);

            allData = allData.concat(jsonData);
            populateProductGroups();

        };

        reader.readAsArrayBuffer(file);
    });
}

function populateProductGroups() {
    const groups = [...new Set(allData.map(row => row["Product group"]))];
    productGroupSelect.innerHTML = `<option value="">Select Product Group</option>`;
    groups.forEach(group => {
        productGroupSelect.innerHTML += `<option value="${group}">${group}</option>`;
    });
}

productGroupSelect.addEventListener("change", () => {
    const selected = productGroupSelect.value;
    const models = [...new Set(
        allData
            .filter(row => row["Product group"].trim().toLowerCase() === selected.trim().toLowerCase())
            .map(row => row["Model"])
    )];
    modelSelect.innerHTML = `<option value="">Select Model</option>`;
    machineTypeSelect.innerHTML = `<option value="">Select Machine Type</option>`;

    models.forEach(model => {
        modelSelect.innerHTML += `<option value="${model}">${model}</option>`;
    });
    machineTypeSelect.innerHTML = `<option value="">Select Machine Type</option>`;

});

modelSelect.addEventListener("change", () => {
    const selectedGroup = productGroupSelect.value;
    const selectedModel = modelSelect.value;

    const machineTypes = [...new Set(
        allData
            .filter(row =>
                row["Product group"].trim().toLowerCase() === selectedGroup.trim().toLowerCase() &&
                row["Model"].trim().toLowerCase() === selectedModel.trim().toLowerCase()
            )
            .map(row => row["Machine Type "])
    )];

    machineTypeSelect.innerHTML = `<option value="">Select Machine Type</option>`;

    machineTypes.forEach(type => {
        machineTypeSelect.innerHTML += `<option value="${type}">${type}</option>`;
    });
});

function getFilteredData(){
    const filteredData = {'CT':null, 'Cap':null};
    filteredData['CT'] = allData.find(row =>
        row["Product group"] === productGroupSelect.value &&
        row["Model"] === modelSelect.value &&
        row["Machine Type "] === machineTypeSelect.value &&
	row["CT & Capacity"] === "CYCLE TIME "
    );

    filteredData['Cap'] = allData.find(row =>
        row["Product group"] === productGroupSelect.value &&
        row["Model"] === modelSelect.value &&
        row["Machine Type "] === machineTypeSelect.value &&
	row["CT & Capacity"] === "CAPACITY"
    );

    if (!filteredData) return;
    console.log(filteredData);
    renderData(filteredData);
}

machineTypeSelect.addEventListener("change", () => {
    getFilteredData()
});

function renderData(row) {
    document.getElementById("manualRobot").textContent = row["CT"]["Manual /Robot "] || "-";
    document.getElementById("totalValue").textContent = row["CT"]["Total "] || "-";

    const dynamicContainer = document.getElementById("dynamicContainer");
    dynamicContainer.innerHTML = `<div class="card">
		<span class="label" id="card-headers">PROCESS</span>
	    	<div class ="card-values">
            		<span class="value" id="card-headers">CYCLE TIME</span>
	    		<span class="value" id="card-headers">CAPACITY</span>
	    	</div>
	</div>`;
    Object.keys(row["CT"]).forEach(key => {
        if (
            	key === "Product group" ||
	    	key === "CT & Capacity" ||
            	key === "Model" ||
            	key === "Machine Type " ||
            	key === "Manual /Robot " ||
            	key === "Total "
        ) return;
	
        const card = document.createElement("div");
	card.className = "card";
        card.innerHTML = `
	    <span class="label">${key}</span>
	    <div class ="card-values">
            <span class="value">${Math.floor(row["CT"][key])}</span>
	    <span class="value">${Math.floor(row["Cap"][key])}</span>
	    </div>
        `;
        dynamicContainer.appendChild(card);
    });

}
