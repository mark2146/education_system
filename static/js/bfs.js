// =============================
// 全域變數
// =============================
let graph = {};             // adjacency list
let nodes = [];             // ["A","B",...]
let startNode = "A";

let bfsOrder = [];          // 正確 BFS 走訪順序
let currentStep = 0;
let result = [];
let visited = new Set();

let queue = [];             // 用來視覺化 BFS queue
let nodeCircleMap = new Map();

// =============================
// 產生隨機無向圖（含 cycle）
// =============================
function generateRandomGraph() {
    const n = Math.floor(Math.random() * 3) + 6; // 6~8
    nodes = [];
    for (let i = 0; i < n; i++) nodes.push(String.fromCharCode(65 + i));

    graph = {};
    nodes.forEach(v => graph[v] = []);

    // 先確保連通
    for (let i = 0; i < n - 1; i++) addUndirectedEdge(nodes[i], nodes[i + 1]);

    // 再隨機加邊
    const extraEdges = Math.floor(Math.random() * 4) + 2; // 2~5
    for (let k = 0; k < extraEdges; k++) {
        let u = nodes[Math.floor(Math.random() * n)];
        let v = nodes[Math.floor(Math.random() * n)];
        if (u !== v) addUndirectedEdge(u, v);
    }

    // 鄰接點排序，答案唯一
    nodes.forEach(u => {
        graph[u] = Array.from(new Set(graph[u])).sort();
    });

    startNode = nodes[0]; // A
}

function addUndirectedEdge(u, v) {
    if (!graph[u].includes(v)) graph[u].push(v);
    if (!graph[v].includes(u)) graph[v].push(u);
}

// =============================
// 建立正確 BFS order（queue）
// =============================
function buildBFSOrder() {
    bfsOrder = [];
    const seen = new Set();
    const q = [];

    seen.add(startNode);
    q.push(startNode);

    while (q.length) {
        const u = q.shift();
        bfsOrder.push(u);
        for (const v of graph[u]) {
            if (!seen.has(v)) {
                seen.add(v);
                q.push(v);
            }
        }
    }
}

// =============================
// 繪製 Graph（圓形佈局）
// =============================
function drawGraph() {
    const area = document.getElementById("graphArea");
    area.innerHTML = "";
    nodeCircleMap.clear();

    const w = Math.max(680, area.clientWidth || 680);
    const h = 320;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", h);

    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.33;

    const pos = {};
    nodes.forEach((u, i) => {
        const theta = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
        pos[u] = {
            x: cx + r * Math.cos(theta),
            y: cy + r * Math.sin(theta)
        };
    });

    // edges
    for (const u of nodes) {
        for (const v of graph[u]) {
            if (u < v) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", pos[u].x);
                line.setAttribute("y1", pos[u].y);
                line.setAttribute("x2", pos[v].x);
                line.setAttribute("y2", pos[v].y);
                line.setAttribute("stroke", "#999");
                svg.appendChild(line);
            }
        }
    }

    // nodes
    for (const u of nodes) {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", pos[u].x);
        circle.setAttribute("cy", pos[u].y);
        circle.setAttribute("r", 22);
        circle.setAttribute("fill", "#ffffff");
        circle.setAttribute("stroke", "#333");
        circle.setAttribute("stroke-width", "2");
        circle.style.cursor = "pointer";

        circle.addEventListener("click", () => handleClick(u, circle));
        svg.appendChild(circle);
        nodeCircleMap.set(u, circle);

        const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
        text.setAttribute("x", pos[u].x);
        text.setAttribute("y", pos[u].y + 5);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("font-size", "16");
        text.textContent = u;
        svg.appendChild(text);

        if (u === startNode) {
            const tag = document.createElementNS("http://www.w3.org/2000/svg", "text");
            tag.setAttribute("x", pos[u].x);
            tag.setAttribute("y", pos[u].y - 30);
            tag.setAttribute("text-anchor", "middle");
            tag.setAttribute("font-size", "12");
            tag.setAttribute("fill", "#0d6efd");
            tag.textContent = "START";
            svg.appendChild(tag);
        }
    }

    area.appendChild(svg);
}

// =============================
// UI 更新
// =============================
function updateViews() {
    document.getElementById("bfsResult").textContent = result.join(" ");
    document.getElementById("queueView").textContent = queue.length
        ? queue.join("  |  ")
        : "(empty)";
}

// =============================
// 點擊判斷：下一個 BFS 出隊拜訪的節點
// =============================
function handleClick(node, circle) {
    if (currentStep >= bfsOrder.length) return;

    const expected = bfsOrder[currentStep];

    if (node === expected) {
        circle.setAttribute("fill", "#28a745"); // 綠
        visited.add(node);
        result.push(node);
        currentStep++;

        // 同步 queue 視覺化：使用「BFS 真實流程」更新
        // queue 代表「已經被 discover、等待 visit」的節點
        // 做法：每點對一次，就等於 dequeue expected，然後 enqueue 它的鄰居（未 visited 且未在 queue）
        if (queue.length && queue[0] === node) queue.shift();
        else {
            // 起始第一步：queue 可能還沒初始化
            // 或使用者重置後：保底
            queue = queue.filter(x => x !== node);
        }

        for (const v of graph[node]) {
            if (!visited.has(v) && !queue.includes(v)) {
                queue.push(v);
            }
        }

        updateViews();

        if (currentStep === bfsOrder.length) {
            setTimeout(() => alert("完成 BFS 走訪！"), 50);
        }
    } else {
        circle.setAttribute("fill", "#dc3545"); // 紅
        setTimeout(() => {
            if (visited.has(node)) circle.setAttribute("fill", "#28a745");
            else circle.setAttribute("fill", "#ffffff");
        }, 500);
    }
}

// =============================
// 重置
// =============================
function resetState(keepGraph = true) {
    bfsOrder = [];
    currentStep = 0;
    result = [];
    visited = new Set();
    queue = [];
    nodeCircleMap.clear();

    document.getElementById("bfsResult").textContent = "";
    document.getElementById("queueView").textContent = "(empty)";

    if (!keepGraph) document.getElementById("graphArea").innerHTML = "";
}

// =============================
// 綁定按鈕
// =============================
document.getElementById("generateGraphBtn").addEventListener("click", () => {
    resetState(false);

    generateRandomGraph();
    buildBFSOrder();
    drawGraph();

    // 初始化 queue：起點先進隊
    queue = [startNode];
    updateViews();

    // debug 看答案
    // console.log("BFS order =", bfsOrder.join(" "));
});

document.getElementById("resetBtn").addEventListener("click", () => {
    if (Object.keys(graph).length === 0) return;

    currentStep = 0;
    result = [];
    visited = new Set();
    queue = [startNode];
    updateViews();

    // 還原顏色
    for (const u of nodes) {
        const c = nodeCircleMap.get(u);
        if (c) c.setAttribute("fill", "#ffffff");
    }
});