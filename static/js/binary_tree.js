const treeArea = document.getElementById("treeArea");
const generateTreeBtn = document.getElementById("generateTreeBtn");
const checkTreeBtn = document.getElementById("checkTreeBtn");
const numbersInput = document.getElementById("numbersInput");
const gameHint = document.getElementById("gameHint");
const selectedInfo = document.getElementById("selectedInfo");

let treeValues = [];
let selectedIndex = null;

const positions = [
    { x: 380, y: 40 },   // root
    { x: 250, y: 140 },  // left
    { x: 510, y: 140 },  // right
    { x: 180, y: 240 },  // left-left
    { x: 320, y: 240 },  // left-right
    { x: 440, y: 240 },  // right-left
    { x: 580, y: 240 }   // right-right
];

function parseInputNumbers() {
    const raw = numbersInput.value.trim();
    if (!raw) return null;

    const nums = raw
        .split(",")
        .map(s => s.trim())
        .filter(s => s !== "")
        .map(Number);

    if (nums.length !== 7) return null;
    if (nums.some(Number.isNaN)) return null;

    const set = new Set(nums);
    if (set.size !== 7) return null;

    return nums;
}

function shuffleArray(arr) {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

function drawTree() {
    treeArea.innerHTML = "";

    if (treeValues.length === 0) return;

    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.width = "760px";
    wrapper.style.height = "340px";
    wrapper.style.margin = "0 auto";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "760");
    svg.setAttribute("height", "340");
    svg.style.position = "absolute";
    svg.style.left = "0";
    svg.style.top = "0";

    const edges = [
        [0, 1], [0, 2],
        [1, 3], [1, 4],
        [2, 5], [2, 6]
    ];

    for (const [parent, child] of edges) {
        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", positions[parent].x);
        line.setAttribute("y1", positions[parent].y + 22);
        line.setAttribute("x2", positions[child].x);
        line.setAttribute("y2", positions[child].y + 22);
        line.setAttribute("stroke", "#999");
        line.setAttribute("stroke-width", "2");
        svg.appendChild(line);
    }

    wrapper.appendChild(svg);

    treeValues.forEach((value, index) => {
        const node = document.createElement("div");
        node.textContent = value;
        node.dataset.index = index;

        node.style.position = "absolute";
        node.style.left = `${positions[index].x - 24}px`;
        node.style.top = `${positions[index].y}px`;
        node.style.width = "48px";
        node.style.height = "48px";
        node.style.borderRadius = "50%";
        node.style.background = selectedIndex === index ? "#0d6efd" : "#fff";
        node.style.color = selectedIndex === index ? "#fff" : "#000";
        node.style.border = "2px solid #333";
        node.style.display = "flex";
        node.style.alignItems = "center";
        node.style.justifyContent = "center";
        node.style.fontWeight = "bold";
        node.style.cursor = "pointer";
        node.style.transition = "0.2s";

        node.addEventListener("click", () => handleNodeClick(index));

        wrapper.appendChild(node);
    });

    treeArea.appendChild(wrapper);
}

function handleNodeClick(index) {
    if (treeValues.length === 0) return;

    if (selectedIndex === null) {
        selectedIndex = index;
        selectedInfo.textContent = `已選取節點位置 ${index}（值：${treeValues[index]}）`;
        drawTree();
        return;
    }

    if (selectedIndex === index) {
        selectedIndex = null;
        selectedInfo.textContent = "尚未選取節點";
        drawTree();
        return;
    }

    [treeValues[selectedIndex], treeValues[index]] = [treeValues[index], treeValues[selectedIndex]];

    gameHint.textContent = `已交換 ${treeValues[index]} 與 ${treeValues[selectedIndex]} 的位置`;
    selectedIndex = null;
    selectedInfo.textContent = "尚未選取節點";
    drawTree();
}

function isBST(arr, index = 0, low = -Infinity, high = Infinity) {
    if (index >= arr.length) return true;

    const value = arr[index];
    if (!(low < value && value < high)) return false;

    const leftOK = isBST(arr, 2 * index + 1, low, value);
    const rightOK = isBST(arr, 2 * index + 2, value, high);

    return leftOK && rightOK;
}

generateTreeBtn.addEventListener("click", () => {
    const nums = parseInputNumbers();

    if (!nums) {
        gameHint.textContent = "請輸入 7 個不重複整數，格式例如：50,30,70,20,40,60,80";
        return;
    }

    treeValues = shuffleArray(nums);
    selectedIndex = null;
    selectedInfo.textContent = "尚未選取節點";
    gameHint.textContent = "樹已隨機生成，請透過交換節點，將它整理成 BST";
    drawTree();
});

checkTreeBtn.addEventListener("click", () => {
    if (treeValues.length === 0) {
        gameHint.textContent = "請先生成亂數樹";
        return;
    }

    if (isBST(treeValues)) {
        gameHint.textContent = "恭喜，你已成功把這棵樹整理成 Binary Search Tree！";
    } else {
        gameHint.textContent = "目前還不是 BST，請繼續調整節點位置。";
    }
});