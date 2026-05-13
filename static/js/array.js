const dimensionSelect = document.getElementById("dimensionSelect");

const oneDSection = document.getElementById("oneDSection");
const twoDSection = document.getElementById("twoDSection");
const threeDSection = document.getElementById("threeDSection");

/* 1D */
const oneDValueInput = document.getElementById("oneDValueInput");
const oneDAddBtn = document.getElementById("oneDAddBtn");
const oneDDeleteBtn = document.getElementById("oneDDeleteBtn");
const oneDClearBtn = document.getElementById("oneDClearBtn");
const oneDContainer = document.getElementById("oneDContainer");

/* 2D */
const rowsInput = document.getElementById("rowsInput");
const colsInput = document.getElementById("colsInput");
const create2DBtn = document.getElementById("create2DBtn");
const rowIndexInput = document.getElementById("rowIndexInput");
const colIndexInput = document.getElementById("colIndexInput");
const twoDValueInput = document.getElementById("twoDValueInput");
const update2DBtn = document.getElementById("update2DBtn");
const twoDContainer = document.getElementById("twoDContainer");

/* 3D */
const layersInput = document.getElementById("layersInput");
const threeDRowsInput = document.getElementById("threeDRowsInput");
const threeDColsInput = document.getElementById("threeDColsInput");
const create3DBtn = document.getElementById("create3DBtn");
const layerIndexInput = document.getElementById("layerIndexInput");
const threeDRowIndexInput = document.getElementById("threeDRowIndexInput");
const threeDColIndexInput = document.getElementById("threeDColIndexInput");
const threeDValueInput = document.getElementById("threeDValueInput");
const update3DBtn = document.getElementById("update3DBtn");
const threeDContainer = document.getElementById("threeDContainer");

let array1D = [];
let array2D = [];
let array3D = [];

function updateDimensionView() {
    const dim = dimensionSelect.value;

    oneDSection.style.display = dim === "1" ? "block" : "none";
    twoDSection.style.display = dim === "2" ? "block" : "none";
    threeDSection.style.display = dim === "3" ? "block" : "none";
}

dimensionSelect.addEventListener("change", updateDimensionView);

/* ---------------- 1D ---------------- */
function render1DArray() {
    oneDContainer.innerHTML = "";

    if (array1D.length === 0) {
        oneDContainer.textContent = "目前 1D Array 為空";
        return;
    }

    const indexRow = document.createElement("div");
    indexRow.style.display = "flex";
    indexRow.style.gap = "8px";
    indexRow.style.marginBottom = "10px";

    const valueRow = document.createElement("div");
    valueRow.style.display = "flex";
    valueRow.style.gap = "8px";

    array1D.forEach((value, index) => {
        const indexBox = document.createElement("div");
        indexBox.textContent = index;
        indexBox.style.width = "60px";
        indexBox.style.textAlign = "center";
        indexBox.style.fontWeight = "bold";
        indexRow.appendChild(indexBox);

        const valueBox = document.createElement("div");
        valueBox.textContent = value;
        valueBox.style.width = "60px";
        valueBox.style.height = "50px";
        valueBox.style.border = "2px solid #333";
        valueBox.style.display = "flex";
        valueBox.style.alignItems = "center";
        valueBox.style.justifyContent = "center";
        valueBox.style.fontWeight = "bold";
        valueRow.appendChild(valueBox);
    });

    oneDContainer.appendChild(indexRow);
    oneDContainer.appendChild(valueRow);
}

oneDAddBtn.addEventListener("click", () => {
    const value = parseInt(oneDValueInput.value, 10);
    if (isNaN(value)) return;

    array1D.push(value);
    oneDValueInput.value = "";
    render1DArray();
});

oneDDeleteBtn.addEventListener("click", () => {
    array1D.pop();
    render1DArray();
});

oneDClearBtn.addEventListener("click", () => {
    array1D = [];
    render1DArray();
});

/* ---------------- 2D ---------------- */
function render2DArray() {
    twoDContainer.innerHTML = "";

    if (array2D.length === 0) {
        twoDContainer.textContent = "尚未建立 2D Array";
        return;
    }

    const table = document.createElement("table");
    table.className = "table table-bordered text-center align-middle mb-0";

    array2D.forEach(row => {
        const tr = document.createElement("tr");
        row.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value;
            td.style.width = "70px";
            td.style.height = "55px";
            tr.appendChild(td);
        });
        table.appendChild(tr);
    });

    twoDContainer.appendChild(table);
}

create2DBtn.addEventListener("click", () => {
    const rows = parseInt(rowsInput.value, 10);
    const cols = parseInt(colsInput.value, 10);

    if (isNaN(rows) || isNaN(cols) || rows <= 0 || cols <= 0) return;

    array2D = Array.from({ length: rows }, () => Array(cols).fill(0));
    render2DArray();
});

update2DBtn.addEventListener("click", () => {
    const r = parseInt(rowIndexInput.value, 10);
    const c = parseInt(colIndexInput.value, 10);
    const v = parseInt(twoDValueInput.value, 10);

    if (array2D.length === 0) return;
    if ([r, c, v].some(Number.isNaN)) return;
    if (r < 0 || r >= array2D.length) return;
    if (c < 0 || c >= array2D[0].length) return;

    array2D[r][c] = v;
    render2DArray();
});

/* ---------------- 3D ---------------- */
function render3DArray() {
    threeDContainer.innerHTML = "";

    if (array3D.length === 0) {
        threeDContainer.textContent = "尚未建立 3D Array";
        return;
    }

    array3D.forEach((layer, layerIndex) => {
        const title = document.createElement("h6");
        title.className = "mt-3";
        title.textContent = `Layer ${layerIndex}`;
        threeDContainer.appendChild(title);

        const table = document.createElement("table");
        table.className = "table table-bordered text-center align-middle mb-3";

        layer.forEach(row => {
            const tr = document.createElement("tr");
            row.forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                td.style.width = "70px";
                td.style.height = "55px";
                tr.appendChild(td);
            });
            table.appendChild(tr);
        });

        threeDContainer.appendChild(table);
    });
}

create3DBtn.addEventListener("click", () => {
    const layers = parseInt(layersInput.value, 10);
    const rows = parseInt(threeDRowsInput.value, 10);
    const cols = parseInt(threeDColsInput.value, 10);

    if ([layers, rows, cols].some(Number.isNaN)) return;
    if (layers <= 0 || rows <= 0 || cols <= 0) return;

    array3D = Array.from({ length: layers }, () =>
        Array.from({ length: rows }, () => Array(cols).fill(0))
    );

    render3DArray();
});

update3DBtn.addEventListener("click", () => {
    const l = parseInt(layerIndexInput.value, 10);
    const r = parseInt(threeDRowIndexInput.value, 10);
    const c = parseInt(threeDColIndexInput.value, 10);
    const v = parseInt(threeDValueInput.value, 10);

    if (array3D.length === 0) return;
    if ([l, r, c, v].some(Number.isNaN)) return;
    if (l < 0 || l >= array3D.length) return;
    if (r < 0 || r >= array3D[l].length) return;
    if (c < 0 || c >= array3D[l][r].length) return;

    array3D[l][r][c] = v;
    render3DArray();
});

updateDimensionView();
render1DArray();
render2DArray();
render3DArray();