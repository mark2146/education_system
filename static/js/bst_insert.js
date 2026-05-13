// let root = null;
// let queue = [];
// let current = null;
// let insertNode = null;

// class Node {
//     constructor(val) {
//         this.val = val;
//         this.left = null;
//         this.right = null;
//         this.x = 0;
//         this.y = 0;
//     }
// }

// // ===== 初始化挑戰 =====
// document.getElementById("startBtn").addEventListener("click", () => {
//     root = null;
//     queue = [];
//     current = null;

//     for (let i = 0; i < 6; i++) {
//         queue.push(Math.floor(Math.random() * 90) + 10);
//     }

//     document.getElementById("numberQueue").textContent = queue.join(" → ");
//     nextNumber();
// });

// // ===== 進入下一個數字 =====
// function nextNumber() {
//     if (queue.length === 0) {
//         alert("挑戰完成！");
//         return;
//     }

//     current = queue.shift();
//     insertNode = root;
//     document.getElementById("currentNumber").textContent = current;
//     document.getElementById("numberQueue").textContent = queue.join(" → ");
// }

// // ===== 使用者點擊節點 =====
// function handleClick(node, circle) {

//     if (!insertNode) return;

//     if (current < node.val) {
//         if (node.left === null) {
//             node.left = new Node(current);
//             finishInsert();
//         } else {
//             insertNode = node.left;
//         }
//     }
//     else if (current > node.val) {
//         if (node.right === null) {
//             node.right = new Node(current);
//             finishInsert();
//         } else {
//             insertNode = node.right;
//         }
//     }
//     else {
//         circle.setAttribute("fill", "#dc3545");
//         setTimeout(() => circle.setAttribute("fill", "#fff"), 500);
//         return;
//     }

//     drawTree();
// }

// // ===== 插入完成 =====
// function finishInsert() {
//     drawTree();
//     setTimeout(() => {
//         nextNumber();
//     }, 600);
// }

// // ===== 若為第一個節點 =====
// function insertRoot() {
//     root = new Node(current);
//     drawTree();
//     nextNumber();
// }

// // ===== 計算深度 =====
// function depth(node) {
//     if (!node) return 0;
//     return 1 + Math.max(depth(node.left), depth(node.right));
// }

// // ===== 設定位置（inorder 排版）=====
// function assignPositions(node, d = 0, arr = []) {
//     if (!node) return arr;

//     assignPositions(node.left, d + 1, arr);
//     arr.push(node);
//     assignPositions(node.right, d + 1, arr);

//     return arr;
// }

// function applyPosition(root) {
//     let nodes = assignPositions(root);
//     nodes.forEach((n, i) => {
//         n.x = 80 + i * 80;
//     });

//     function setY(node, level = 0) {
//         if (!node) return;
//         node.y = level * 80 + 40;
//         setY(node.left, level + 1);
//         setY(node.right, level + 1);
//     }

//     setY(root);
// }

// // ===== 畫樹 =====
// function drawTree() {

//     const area = document.getElementById("treeArea");
//     area.innerHTML = "";

//     if (!root) {
//         insertRoot();
//         return;
//     }

//     applyPosition(root);

//     const svgHeight = depth(root) * 80 + 80;

//     let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
//     svg.setAttribute("width", "100%");
//     svg.setAttribute("height", svgHeight);

//     function drawEdges(node) {
//         if (!node) return;

//         if (node.left) {
//             drawLine(node, node.left);
//             drawEdges(node.left);
//         }
//         if (node.right) {
//             drawLine(node, node.right);
//             drawEdges(node.right);
//         }
//     }

//     function drawLine(p, c) {
//         let line = document.createElementNS("http://www.w3.org/2000/svg", "line");
//         line.setAttribute("x1", p.x);
//         line.setAttribute("y1", p.y);
//         line.setAttribute("x2", c.x);
//         line.setAttribute("y2", c.y);
//         line.setAttribute("stroke", "#999");
//         svg.appendChild(line);
//     }

//     drawEdges(root);

//     function drawNodes(node) {
//         if (!node) return;

//         let circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
//         circle.setAttribute("cx", node.x);
//         circle.setAttribute("cy", node.y);
//         circle.setAttribute("r", 22);
//         circle.setAttribute("fill", "#ffffff");
//         circle.setAttribute("stroke", "#333");
//         circle.setAttribute("stroke-width", "2");
//         circle.style.cursor = "pointer";

//         circle.addEventListener("click", () => handleClick(node, circle));

//         svg.appendChild(circle);

//         let text = document.createElementNS("http://www.w3.org/2000/svg", "text");
//         text.setAttribute("x", node.x);
//         text.setAttribute("y", node.y + 5);
//         text.setAttribute("text-anchor", "middle");
//         text.setAttribute("font-size", "16");
//         text.textContent = node.val;

//         svg.appendChild(text);

//         drawNodes(node.left);
//         drawNodes(node.right);
//     }

//     drawNodes(root);
//     area.appendChild(svg);
// }
const treeArea = document.getElementById("treeArea");
const generateTreeBtn = document.getElementById("generateTreeBtn");
const startInsertBtn = document.getElementById("startInsertBtn");
const insertValueInput = document.getElementById("insertValueInput");
const targetInsertValue = document.getElementById("targetInsertValue");
const insertHint = document.getElementById("insertHint");
const insertPath = document.getElementById("insertPath");

let bstRoot = null;
let currentInsertValue = null;
let expectedPath = [];
let clickedStep = 0;
let nodeMap = {};

class BSTNode {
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

function computeInsertPath(root, val) {
    const path = [];
    let current = root;

    while (current !== null) {
        path.push(current.val);
        if (val < current.val) {
            if (current.left === null) break;
            current = current.left;
        } else if (val > current.val) {
            if (current.right === null) break;
            current = current.right;
        } else {
            break;
        }
    }

    return path;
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

    const wrapper = document.createElement("div");
    wrapper.style.position = "relative";
    wrapper.style.width = "760px";
    wrapper.style.height = "420px";
    wrapper.style.margin = "0 auto";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "760");
    svg.setAttribute("height", "420");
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
    if (currentInsertValue === null || expectedPath.length === 0) return;

    const expectedValue = expectedPath[clickedStep];

    if (value === expectedValue) {
        element.style.background = "#198754";
        element.style.color = "#fff";
        element.style.borderColor = "#198754";

        clickedStep++;
        updatePathDisplay();

        if (clickedStep < expectedPath.length) {
            const nextNodeVal = expectedPath[clickedStep];
            if (currentInsertValue < expectedValue) {
                insertHint.textContent = `${currentInsertValue} < ${expectedValue}，請往左邊找 ${nextNodeVal}`;
            } else {
                insertHint.textContent = `${currentInsertValue} > ${expectedValue}，請往右邊找 ${nextNodeVal}`;
            }
        } else {
            bstRoot = insertBST(bstRoot, currentInsertValue);
            insertHint.textContent = `插入完成：${currentInsertValue} 已成功加入 BST`;
            currentInsertValue = null;
            expectedPath = [];
            clickedStep = 0;
            targetInsertValue.textContent = "尚未設定";
            setTimeout(drawTree, 400);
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
    insertPath.textContent = visited.join(" → ");
}

generateTreeBtn.addEventListener("click", () => {
    generateSampleBST();
    drawTree();
    currentInsertValue = null;
    expectedPath = [];
    clickedStep = 0;
    insertPath.textContent = "";
    targetInsertValue.textContent = "尚未設定";
    insertHint.textContent = "請輸入要插入的數字，然後按下開始插入";
});

startInsertBtn.addEventListener("click", () => {
    if (!bstRoot) {
        insertHint.textContent = "請先生成範例 BST";
        return;
    }

    const val = parseInt(insertValueInput.value, 10);

    if (isNaN(val)) {
        insertHint.textContent = "請輸入有效的整數";
        return;
    }

    const existingValues = collectNodes(bstRoot).map(n => n.val);
    if (existingValues.includes(val)) {
        insertHint.textContent = "此數值已存在於 BST，請輸入其他數字";
        return;
    }

    currentInsertValue = val;
    expectedPath = computeInsertPath(bstRoot, val);
    clickedStep = 0;
    insertPath.textContent = "";
    targetInsertValue.textContent = val;

    if (expectedPath.length > 0) {
        insertHint.textContent = `請先從根節點 ${expectedPath[0]} 開始比較`;
    } else {
        insertHint.textContent = "樹為空，將直接插入根節點";
    }

    drawTree();
});