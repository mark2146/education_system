// =============================
// 設定
// =============================
const showHint = true; // 教學提示：顯示下一個正確節點

// =============================
// 全域變數
// =============================
let nodes = [];
let graph = {}; // adjacency list: {A:[{to:'B', w:3}, ...], ...}
let startNode = "A";

let dist = {};
let prev = {};
let fixed = new Set(); // 已確定的節點

let fixedOrder = [];
let currentStep = 0;

let nodeCircleMap = new Map();

// =============================
// Utils
// =============================
function INF() { return 1e15; }

function addUndirectedEdge(u, v, w) {
    graph[u].push({to: v, w});
    graph[v].push({to: u, w});
}

function formatDist(d) {
    return d >= INF()/2 ? "∞" : String(d);
}

// =============================
// 產生隨機加權連通圖（無向，權重 1~9）
// =============================
function generateRandomWeightedGraph() {
    const n = Math.floor(Math.random() * 3) + 6; // 6~8
    nodes = [];
    for (let i = 0; i < n; i++) nodes.push(String.fromCharCode(65 + i));

    graph = {};
    nodes.forEach(u => graph[u] = []);

    // 先確保連通：鏈狀
    for (let i = 0; i < n - 1; i++) {
        const w = Math.floor(Math.random() * 9) + 1;
        addUndirectedEdge(nodes[i], nodes[i+1], w);
    }

    // 隨機加邊（製造多條路）
    const extraEdges = Math.floor(Math.random() * 5) + 3; // 3~7
    for (let k = 0; k < extraEdges; k++) {
        let u = nodes[Math.floor(Math.random() * n)];
        let v = nodes[Math.floor(Math.random() * n)];
        if (u === v) continue;

        // 避免太多重複邊
        const exist = graph[u].some(e => e.to === v);
        if (exist) continue;

        const w = Math.floor(Math.random() * 9) + 1;
        addUndirectedEdge(u, v, w);
    }

    // 固定排序，讓 tie-break 可預期
    nodes.forEach(u => {
        graph[u].sort((a, b) => a.to.localeCompare(b.to));
    });

    startNode = nodes[0]; // A
}

// =============================
// 初始化 dist/prev
// =============================
function initDijkstraState() {
    dist = {};
    prev = {};
    fixed = new Set();
    fixedOrder = [];
    currentStep = 0;

    nodes.forEach(u => {
        dist[u] = INF();
        prev[u] = null;
    });
    dist[startNode] = 0;
}

// =============================
// 找下一個要 fixed 的節點（最小 dist，tie 用字母）
// =============================
function pickNext() {
    let best = null;
    for (const u of nodes) {
        if (fixed.has(u)) continue;
        if (best === null) best = u;
        else {
            if (dist[u] < dist[best]) best = u;
            else if (dist[u] === dist[best] && u < best) best = u;
        }
    }
    return best;
}

// =============================
// Relax u 的鄰居
// =============================
function relaxFrom(u) {
    for (const e of graph[u]) {
        const v = e.to, w = e.w;
        if (fixed.has(v)) continue;
        if (dist[v] > dist[u] + w) {
            dist[v] = dist[u] + w;
            prev[v] = u;
        }
    }
}

// =============================
// 繪製 Graph（圓形佈局 + 邊權重文字）
// =============================
function drawGraph() {
    const area = document.getElementById("graphArea");
    area.innerHTML = "";
    nodeCircleMap.clear();

    const w = Math.max(720, area.clientWidth || 720);
    const h = 340;

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", h);

    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.34;

    const pos = {};
    nodes.forEach((u, i) => {
        const theta = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
        pos[u] = { x: cx + r * Math.cos(theta), y: cy + r * Math.sin(theta) };
    });

    // edges (u < v)
    for (const u of nodes) {
        for (const e of graph[u]) {
            const v = e.to;
            if (u < v) {
                const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
                line.setAttribute("x1", pos[u].x);
                line.setAttribute("y1", pos[u].y);
                line.setAttribute("x2", pos[v].x);
                line.setAttribute("y2", pos[v].y);
                line.setAttribute("stroke", "#999");
                svg.appendChild(line);

                // weight label at midpoint
                const mx = (pos[u].x + pos[v].x) / 2;
                const my = (pos[u].y + pos[v].y) / 2;

                const wt = document.createElementNS("http://www.w3.org/2000/svg", "text");
                wt.setAttribute("x", mx);
                wt.setAttribute("y", my - 6);
                wt.setAttribute("text-anchor", "middle");
                wt.setAttribute("font-size", "12");
                wt.setAttribute("fill", "#555");
                wt.textContent = e.w;
                svg.appendChild(wt);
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
// dist 表格渲染
// =============================
function renderDistTable() {
    const tbody = document.getElementById("distTableBody");
    tbody.innerHTML = "";

    for (const u of nodes) {
        const tr = document.createElement("tr");

        const status = fixed.has(u) ? "fixed" : "unfixed";

        tr.innerHTML = `
            <td class="fw-bold">${u}</td>
            <td>${formatDist(dist[u])}</td>
            <td>${prev[u] ? prev[u] : "-"}</td>
            <td>
                <span class="badge ${fixed.has(u) ? "bg-success" : "bg-secondary"}">
                    ${status}
                </span>
            </td>
        `;

        tbody.appendChild(tr);
    }
}

// =============================
// UI 更新
// =============================
function updateViews() {
    document.getElementById("fixedResult").textContent = fixedOrder.join(" ");

    const next = pickNext();
    document.getElementById("nextHint").textContent =
        (showHint && next) ? `Next = ${next} (dist=${formatDist(dist[next])})` : "(hint off)";

    renderDistTable();
}

// =============================
// 點擊判斷：下一個要 fixed 的節點
// =============================
function handleClick(u, circle) {
    if (fixed.size === nodes.length) return;

    const expected = pickNext();

    if (u === expected) {
        // 正確：固定它
        fixed.add(u);
        fixedOrder.push(u);
        circle.setAttribute("fill", "#28a745"); // 綠

        // relax
        relaxFrom(u);

        updateViews();

        if (fixed.size === nodes.length) {
            setTimeout(() => alert("完成 Dijkstra（所有節點最短距離已確定）！"), 50);
        }
    } else {
        // 錯誤
        circle.setAttribute("fill", "#dc3545");
        setTimeout(() => {
            // fixed 的維持綠，其他白
            if (fixed.has(u)) circle.setAttribute("fill", "#28a745");
            else circle.setAttribute("fill", "#ffffff");
        }, 500);
    }
}

// =============================
// Reset（保留同一張圖重玩）
// =============================
function softResetKeepGraph() {
    initDijkstraState();

    // 還原節點顏色
    for (const u of nodes) {
        const c = nodeCircleMap.get(u);
        if (c) c.setAttribute("fill", "#ffffff");
    }

    updateViews();
}

// =============================
// 綁定按鈕
// =============================
document.getElementById("generateGraphBtn").addEventListener("click", () => {
    generateRandomWeightedGraph();
    initDijkstraState();
    drawGraph();
    updateViews();

    // debug
    // console.log(graph, dist, prev);
});

document.getElementById("resetBtn").addEventListener("click", () => {
    if (nodes.length === 0) return;
    softResetKeepGraph();
});