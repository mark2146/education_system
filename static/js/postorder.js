// =============================
// 全域變數
// =============================
let root = null;
let postorderList = [];
let currentStep = 0;
let result = [];

// =============================
// 節點建構
// =============================
class TreeNode {
    constructor(id) {
        this.id = id;
        this.left = null;
        this.right = null;
        this.x = 0;
        this.y = 0;
    }
}

// =============================
// 產生隨機樹
// =============================
function generateRandomTree() {
    const nodeCount = Math.floor(Math.random() * 3) + 5; // 5~7 個節點

    let nodes = [];
    for (let i = 1; i <= nodeCount; i++) {
        nodes.push(new TreeNode(i));
    }

    let queue = [nodes[0]];
    let index = 1;

    while (index < nodes.length) {
        let parent = queue.shift();

        if (index < nodes.length && Math.random() > 0.3) {
            parent.left = nodes[index++];
            queue.push(parent.left);
        }

        if (index < nodes.length && Math.random() > 0.3) {
            parent.right = nodes[index++];
            queue.push(parent.right);
        }
    }

    root = nodes[0];
}

// =============================
// Postorder 計算（Left -> Right -> Root）
// =============================
function buildPostorder(node) {
    if (!node) return;
    buildPostorder(node.left);
    buildPostorder(node.right);
    postorderList.push(node.id);
}

// =============================
// 取得樹深度（避免 SVG 被裁切）
// =============================
function getTreeDepth(node) {
    if (!node) return 0;
    return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right));
}

// =============================
// 設定節點座標
// =============================
function assignPositions(node, depth = 0, xMin = 0, xMax = 600) {
    if (!node) return;

    node.x = (xMin + xMax) / 2;
    node.y = depth * 80 + 40;

    assignPositions(node.left, depth + 1, xMin, node.x);
    assignPositions(node.right, depth + 1, node.x, xMax);
}

// =============================
// 繪製樹
// =============================
function drawTree() {
    const area = document.getElementById("treeArea");
    area.innerHTML = "";

    const depth = getTreeDepth(root);
    const svgHeight = depth * 80 + 80;

    let svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", svgHeight);

    // 畫線
    function drawEdges(node) {
        if (!node) return;

        if (node.left) {
            drawLine(node, node.left);
            drawEdges(node.left);
        }
        if (node.right) {
            drawLine(node, node.right);
            drawEdges(node.right);
        }
    }

    function drawLine(parent, child) {
        let line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", parent.x);
        line.setAttribute("y1", parent.y);
        line.setAttribute("x2", child.x);
        line.setAttribute("y2", child.y);
        line.setAttribute("stroke", "#999");
        svg.appendChild(line);
    }

    drawEdges(root);

    // 畫節點
    function drawNodes(node) {
        if (!node) return;

        let circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", node.x);
        circle.setAttribute("cy", node.y);
        circle.setAttribute("r", 22);
        circle.setAttribute("fill", "#ffffff");
        circle.setAttribute("stroke", "#333");
        circle.setAttribute("stroke-width", "2");
        circle.style.cursor = "pointer";

        circle.addEventListener("click", () => handleClick(node.id, circle));

        svg.appendChild(circle);

        let text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", node.x);
        text.setAttribute("y", node.y + 5);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("font-size", "16");
        text.textContent = node.id;

        svg.appendChild(text);

        drawNodes(node.left);
        drawNodes(node.right);
    }

    drawNodes(root);

    area.appendChild(svg);
}

// =============================
// 點擊判斷
// =============================
function handleClick(id, circle) {
    if (currentStep >= postorderList.length) return;

    if (id === postorderList[currentStep]) {
        circle.setAttribute("fill", "#28a745");
        result.push(id);
        currentStep++;
        document.getElementById("postorderResult").textContent = result.join(" ");

        if (currentStep === postorderList.length) {
            alert("完成 Postorder 走訪！");
        }
    } else {
        circle.setAttribute("fill", "#dc3545");
        setTimeout(() => {
            circle.setAttribute("fill", "#ffffff");
        }, 500);
    }
}

// =============================
// 初始化
// =============================
document.getElementById("generateTreeBtn").addEventListener("click", () => {
    postorderList = [];
    result = [];
    currentStep = 0;
    document.getElementById("postorderResult").textContent = "";

    generateRandomTree();

    // 使用容器寬度排版更穩定
    const area = document.getElementById("treeArea");
    const width = Math.max(600, area.clientWidth || 600);
    assignPositions(root, 0, 0, width);

    buildPostorder(root);
    drawTree();
});