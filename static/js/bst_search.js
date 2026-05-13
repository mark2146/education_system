const treeArea = document.getElementById("treeArea");
const generateTreeBtn = document.getElementById("generateTreeBtn");
const startSearchBtn = document.getElementById("startSearchBtn");
const searchValueInput = document.getElementById("searchValueInput");
const targetSearchValue = document.getElementById("targetSearchValue");
const searchHint = document.getElementById("searchHint");
const searchPath = document.getElementById("searchPath");

let bstRoot = null;
let currentSearchValue = null;
let expectedPath = [];
let clickedStep = 0;
let nodeMap = {};
let searchFound = false;

class BSTNode  {
    constructor(val) {
        this.val = val;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
    }
}

function insertBST(root, val) {
    if (root === null) return new BSTNode(val);

    if (val < root.val) {
        root.left = insertBST(root.left, val);
    } else if (val > root.val) {
        root.right = insertBST(root.right, val);
    }

    return root;
}

function generateSampleBST() {
    const values = [50, 30, 70, 20, 40, 60, 80];
    bstRoot = null;
    for (const v of values) {
        bstRoot = insertBST(bstRoot, v);
    }
}

function computeSearchPath(root, target) {
    const path = [];
    let current = root;
    let found = false;

    while (current !== null) {
        path.push(current.val);

        if (target === current.val) {
            found = true;
            break;
        } else if (target < current.val) {
            current = current.left;
        } else {
            current = current.right;
        }
    }

    return { path, found };
}

function getTreeDepth(node) {
    if (!node) return 0;
    return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right));
}

function assignPositions(node, x, y, gap) {
    if (!node) return;
    node.x = x;
    node.y = y;

    if (node.left) assignPositions(node.left, x - gap, y + 80, gap / 1.8);
    if (node.right) assignPositions(node.right, x + gap, y + 80, gap / 1.8);
}

function collectNodes(node, arr = []) {
    if (!node) return arr;
    arr.push(node);
    collectNodes(node.left, arr);
    collectNodes(node.right, arr);
    return arr;
}

function drawTree() {
    if (!bstRoot) {
        treeArea.innerHTML = "";
        return;
    }

    treeArea.innerHTML = "";
    nodeMap = {};

    assignPositions(bstRoot, 380, 40, 140);

    const depth = getTreeDepth(bstRoot);
    const height = Math.max(320, depth * 100);

    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.width = "760px";
    wrapper.style.height = height + "px";
    wrapper.style.margin = "0 auto";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "760");
    svg.setAttribute("height", height);
    svg.style.position = "absolute";
    svg.style.left = "0";
    svg.style.top = "0";

    const nodes = collectNodes(bstRoot);

    for (const node of nodes) {
        if (node.left) {
            const line = document.createElementNS(svgNS, "line");
            line.setAttribute("x1", node.x);
            line.setAttribute("y1", node.y + 20);
            line.setAttribute("x2", node.left.x);
            line.setAttribute("y2", node.left.y + 20);
            line.setAttribute("stroke", "#999");
            line.setAttribute("stroke-width", "2");
            svg.appendChild(line);
        }

        if (node.right) {
            const line = document.createElementNS(svgNS, "line");
            line.setAttribute("x1", node.x);
            line.setAttribute("y1", node.y + 20);
            line.setAttribute("x2", node.right.x);
            line.setAttribute("y2", node.right.y + 20);
            line.setAttribute("stroke", "#999");
            line.setAttribute("stroke-width", "2");
            svg.appendChild(line);
        }
    }

    wrapper.appendChild(svg);

    for (const node of nodes) {
        const div = document.createElement("div");
        div.className = "bst-node";
        div.textContent = node.val;
        div.dataset.value = node.val;

        div.style.position = "absolute";
        div.style.left = `${node.x - 22}px`;
        div.style.top = `${node.y}px`;
        div.style.width = "44px";
        div.style.height = "44px";
        div.style.borderRadius = "50%";
        div.style.background = "#fff";
        div.style.border = "2px solid #333";
        div.style.display = "flex";
        div.style.alignItems = "center";
        div.style.justifyContent = "center";
        div.style.fontWeight = "bold";
        div.style.cursor = "pointer";
        div.style.transition = "0.2s";

        div.addEventListener("click", () => handleNodeClick(node.val, div));

        wrapper.appendChild(div);
        nodeMap[node.val] = div;
    }

    treeArea.appendChild(wrapper);
}

function handleNodeClick(value, element) {
    if (currentSearchValue === null || expectedPath.length === 0) return;

    const expectedValue = expectedPath[clickedStep];

    if (value === expectedValue) {
        element.style.background = "#198754";
        element.style.color = "#fff";
        element.style.borderColor = "#198754";

        clickedStep++;
        updatePathDisplay();

        if (clickedStep < expectedPath.length) {
            const currentNodeVal = expectedPath[clickedStep - 1];
            const nextNodeVal = expectedPath[clickedStep];

            if (currentSearchValue < currentNodeVal) {
                searchHint.textContent = `${currentSearchValue} < ${currentNodeVal}，請往左邊找 ${nextNodeVal}`;
            } else if (currentSearchValue > currentNodeVal) {
                searchHint.textContent = `${currentSearchValue} > ${currentNodeVal}，請往右邊找 ${nextNodeVal}`;
            }
        } else {
            if (searchFound) {
                searchHint.textContent = `搜尋成功：已找到 ${currentSearchValue}`;
            } else {
                searchHint.textContent = `搜尋結束：BST 中不存在 ${currentSearchValue}`;
            }

            currentSearchValue = null;
            expectedPath = [];
            clickedStep = 0;
            targetSearchValue.textContent = "尚未設定";
        }
    } else {
        const oldBg = element.style.background;
        const oldColor = element.style.color;
        const oldBorder = element.style.borderColor;

        element.style.background = "#dc3545";
        element.style.color = "#fff";
        element.style.borderColor = "#dc3545";

        setTimeout(() => {
            element.style.background = oldBg || "#fff";
            element.style.color = oldColor || "#000";
            element.style.borderColor = oldBorder || "#333";
        }, 500);
    }
}

function updatePathDisplay() {
    const visited = expectedPath.slice(0, clickedStep);
    searchPath.textContent = visited.join(" → ");
}

generateTreeBtn.addEventListener("click", () => {
    generateSampleBST();
    drawTree();
    currentSearchValue = null;
    expectedPath = [];
    clickedStep = 0;
    searchFound = false;
    searchPath.textContent = "";
    targetSearchValue.textContent = "尚未設定";
    searchHint.textContent = "請輸入要搜尋的數字，然後按下開始搜尋";
});

startSearchBtn.addEventListener("click", () => {
    if (!bstRoot) {
        searchHint.textContent = "請先生成範例 BST";
        return;
    }

    const val = parseInt(searchValueInput.value, 10);

    if (isNaN(val)) {
        searchHint.textContent = "請輸入有效的整數";
        return;
    }

    const result = computeSearchPath(bstRoot, val);

    currentSearchValue = val;
    expectedPath = result.path;
    searchFound = result.found;
    clickedStep = 0;
    searchPath.textContent = "";
    targetSearchValue.textContent = val;

    if (expectedPath.length > 0) {
        searchHint.textContent = `請先從根節點 ${expectedPath[0]} 開始搜尋`;
    } else {
        searchHint.textContent = "目前樹是空的";
    }

    drawTree();
});