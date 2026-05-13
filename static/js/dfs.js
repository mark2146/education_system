// =============================
// 全域變數
// =============================
let graph = {};            // adjacency list: {A:[B,C], ...}
let nodes = [];            // ["A","B","C"...]
let startNode = "A";

let dfsOrder = [];         // 正確 DFS 走訪順序
let currentStep = 0;
let result = [];
let visited = new Set();

let stack = [];            // 用來視覺化 DFS（path stack）
let nodeCircleMap = new Map(); // node -> SVG circle element

// =============================
// 產生隨機無向圖（含 cycle 機率）
// =============================
function generateRandomGraph() {
    // 6~8 個節點
    const n = Math.floor(Math.random() * 3) + 6; // 6,7,8
    nodes = [];
    for (let i = 0; i < n; i++) nodes.push(String.fromCharCode(65 + i)); // A,B,C...

    graph = {};
    nodes.forEach(v => graph[v] = []);

    // 先確保連通：用一條鏈 A-B-C-...
    for (let i = 0; i < n - 1; i++) addUndirectedEdge(nodes[i], nodes[i + 1]);

    // 再隨機加邊（製造 cycle）
    const extraEdges = Math.floor(Math.random() * 4) + 2; // 2~5
    for (let k = 0; k < extraEdges; k++) {
        let u = nodes[Math.floor(Math.random() * n)];
        let v = nodes[Math.floor(Math.random() * n)];
        if (u !== v) addUndirectedEdge(u, v);
    }

    // 鄰接點排序，讓 DFS 分支順序固定（答案唯一）
    nodes.forEach(u => {
        graph[u] = Array.from(new Set(graph[u])).sort();
    });

    startNode = nodes[0]; // 永遠從 A 開始（也可以改成 random）
}

function addUndirectedEdge(u, v) {
    if (!graph[u].includes(v)) graph[u].push(v);
    if (!graph[v].includes(u)) graph[v].push(u);
}

// =============================
// 建立正確 DFS order（遞迴）
// =============================
function buildDFSOrder() {
    dfsOrder = [];
    const seen = new Set();

    function dfs(u) {
        seen.add(u);
        dfsOrder.push(u);
        for (const v of graph[u]) {
            if (!seen.has(v)) dfs(v);
        }
    }

    dfs(startNode);
}

// =============================
// 繪製 Graph（簡單圓形佈局）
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

    // 圓形佈局座標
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

    // 畫邊（避免重複：只畫 u < v）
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

    // 畫節點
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

        // Start 標記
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
// UI：更新結果 + Stack
// =============================
function updateViews() {
    document.getElementById("dfsResult").textContent = result.join(" ");

    // Stack 顯示：top 在右邊
    document.getElementById("stackView").textContent = stack.length
        ? stack.join(" → ")
        : "(empty)";
}

// =============================
// 判斷：點擊下一步 DFS 是否正確
// =============================
function handleClick(node, circle) {
    if (currentStep >= dfsOrder.length) return;

    const expected = dfsOrder[currentStep];

    if (node === expected) {
        // 正確
        circle.setAttribute("fill", "#28a745");
        visited.add(node);
        result.push(node);
        currentStep++;

        // Stack：模擬「目前遞迴路徑」
        // 規則：如果你點的是下一個 DFS node，它一定是從目前 stack 某處延伸或回溯後延伸
        // 簡化做法：把 node push，並嘗試把 stack 回溯到能連到 node 的位置
        if (stack.length === 0) {
            stack.push(node);
        } else {
            // 回溯：找到 stack 從尾巴往前，第一個和 node 有邊的點
            while (stack.length > 0) {
                const top = stack[stack.length - 1];
                if (graph[top].includes(node) || top === node) break;
                stack.pop();
            }
            stack.push(node);
        }

        updateViews();

        if (currentStep === dfsOrder.length) {
            setTimeout(() => alert("完成 DFS 走訪！"), 50);
        }
    } else {
        // 錯誤
        circle.setAttribute("fill", "#dc3545");
        setTimeout(() => {
            // 已正確點過的維持綠色，未點過回白
            if (visited.has(node)) circle.setAttribute("fill", "#28a745");
            else circle.setAttribute("fill", "#ffffff");
        }, 500);
    }
}

// =============================
// 重置狀態
// =============================
function resetState(keepGraph = true) {
    dfsOrder = [];
    currentStep = 0;
    result = [];
    visited = new Set();
    stack = [];
    nodeCircleMap.clear();

    document.getElementById("dfsResult").textContent = "";
    document.getElementById("stackView").textContent = "(empty)";

    if (!keepGraph) {
        document.getElementById("graphArea").innerHTML = "";
    }
}

// =============================
// 綁定按鈕
// =============================
document.getElementById("generateGraphBtn").addEventListener("click", () => {
    resetState(false);

    generateRandomGraph();
    buildDFSOrder();
    drawGraph();
    updateViews();

    // 你要 debug 看答案可以開這行
    // console.log("DFS order =", dfsOrder.join(" "));
});

document.getElementById("resetBtn").addEventListener("click", () => {
    // 重置但保留同一張圖，讓學生重玩同一題
    if (Object.keys(graph).length === 0) return;

    currentStep = 0;
    result = [];
    visited = new Set();
    stack = [];
    updateViews();

    // 把所有節點顏色回白
    for (const u of nodes) {
        const c = nodeCircleMap.get(u);
        if (c) c.setAttribute("fill", "#ffffff");
    }
});