const mergeCount = document.getElementById("mergeCount");
const mergeCountValue = document.getElementById("mergeCountValue");
const mergeGenerate = document.getElementById("mergeGenerate");
const mergeHint = document.getElementById("mergeHint");
const mergeReset = document.getElementById("mergeReset");
const mergeNextStage = document.getElementById("mergeNextStage");
const chooseLeft = document.getElementById("chooseLeft");
const chooseRight = document.getElementById("chooseRight");

const mergeStage = document.getElementById("mergeStage");
const mergeStep = document.getElementById("mergeStep");
const mergeCompareText = document.getElementById("mergeCompareText");
const mergeMessage = document.getElementById("mergeMessage");
const mergeArea = document.getElementById("mergeArea");

mergeCount.addEventListener("input", () => {
    mergeCountValue.textContent = mergeCount.value;
});

let game = null;

function randomArray(n) {
    const arr = [];
    while (arr.length < n) {
        const v = Math.floor(Math.random() * 90) + 10;
        if (!arr.includes(v)) arr.push(v);
    }
    return arr;
}

function copyGroup(group) {
    return {
        values: group.values.slice(),
        start: group.start
    };
}

function copyGroups(groups) {
    return groups.map(copyGroup);
}

function buildSplitLevels(arr) {
    const levels = [];
    let groups = [{ values: arr.slice(), start: 0 }];
    levels.push(copyGroups(groups));

    while (groups.some(g => g.values.length > 1)) {
        const next = [];
        for (const g of groups) {
            if (g.values.length === 1) {
                next.push(copyGroup(g));
            } else {
                const mid = Math.floor(g.values.length / 2);
                next.push({
                    values: g.values.slice(0, mid),
                    start: g.start
                });
                next.push({
                    values: g.values.slice(mid),
                    start: g.start + mid
                });
            }
        }
        groups = next;
        levels.push(copyGroups(groups));
    }

    return levels;
}

function getLeavesFromLevels(levels) {
    return copyGroups(levels[levels.length - 1]);
}

function initGame(arr) {
    const levels = buildSplitLevels(arr);

    game = {
        original: arr.slice(),
        step: 0,
        phase: "split",
        levels,
        groups: getLeavesFromLevels(levels),
        pendingPairs: [],
        mergedThisRound: [],
        currentLeft: null,
        currentRight: null,
        resultGroup: null,
        li: 0,
        ri: 0,
        finished: false
    };

    mergeHint.disabled = false;
    mergeReset.disabled = false;
    mergeNextStage.disabled = false;
    chooseLeft.disabled = true;
    chooseRight.disabled = true;

    mergeStage.textContent = "分割階段";
    mergeStep.textContent = "0";
    mergeCompareText.textContent = "尚未進入比較";
    mergeMessage.textContent = "先觀察分割結果，準備開始合併。";

    render();
}

function createGame() {
    const arr = randomArray(Number(mergeCount.value));
    initGame(arr);
}

function resetGame() {
    if (!game) return;
    initGame(game.original);
}

function startMerge() {
    if (!game || game.phase !== "split") return;

    game.phase = "merge";
    game.step = 1;
    mergeNextStage.disabled = true;
    prepareRound();
}

function prepareRound() {
    if (game.groups.length === 1) {
        game.phase = "done";
        game.finished = true;
        chooseLeft.disabled = true;
        chooseRight.disabled = true;
        mergeStage.textContent = "排序完成";
        mergeCompareText.textContent = "比較完成";
        mergeMessage.textContent = "恭喜，Merge Sort 完成。";
        render();
        return;
    }

    game.pendingPairs = [];
    game.mergedThisRound = [];

    for (let i = 0; i < game.groups.length; i += 2) {
        if (i + 1 < game.groups.length) {
            game.pendingPairs.push([
                copyGroup(game.groups[i]),
                copyGroup(game.groups[i + 1])
            ]);
        } else {
            game.mergedThisRound.push(copyGroup(game.groups[i]));
        }
    }

    startNextPair();
}

function startNextPair() {
    if (game.pendingPairs.length === 0) {
        game.groups = copyGroups(game.mergedThisRound).sort((a, b) => a.start - b.start);
        game.step++;
        prepareRound();
        return;
    }

    const [left, right] = game.pendingPairs.shift();

    game.currentLeft = left;
    game.currentRight = right;
    game.resultGroup = {
        values: [],
        start: left.start
    };
    game.li = 0;
    game.ri = 0;

    chooseLeft.disabled = false;
    chooseRight.disabled = false;

    mergeStage.textContent = "合併階段";
    mergeMessage.textContent = "請選出目前比較時較小的那一邊。";

    render();
}

function getLeftValue() {
    if (!game.currentLeft || game.li >= game.currentLeft.values.length) return null;
    return game.currentLeft.values[game.li];
}

function getRightValue() {
    if (!game.currentRight || game.ri >= game.currentRight.values.length) return null;
    return game.currentRight.values[game.ri];
}

function getCorrectSide() {
    const lv = getLeftValue();
    const rv = getRightValue();

    if (lv === null) return "right";
    if (rv === null) return "left";
    return lv <= rv ? "left" : "right";
}

function chooseSide(side) {
    if (!game || game.phase !== "merge" || game.finished) return;

    const correct = getCorrectSide();
    const lv = getLeftValue();
    const rv = getRightValue();

    if (side !== correct) {
        mergeMessage.textContent =
            `選錯了。左邊是 ${lv ?? "無"}，右邊是 ${rv ?? "無"}，應該選${correct === "left" ? "左邊較小" : "右邊較小"}。`;
        return;
    }

    if (side === "left") {
        game.resultGroup.values.push(lv);
        game.li++;
        mergeMessage.textContent = `正確，因為 ${lv} 較小，所以先放左邊。`;
    } else {
        game.resultGroup.values.push(rv);
        game.ri++;
        mergeMessage.textContent = `正確，因為 ${rv} 較小，所以先放右邊。`;
    }

    const leftDone = game.li >= game.currentLeft.values.length;
    const rightDone = game.ri >= game.currentRight.values.length;

    if (leftDone || rightDone) {
        finishCurrentPair();
    }

    render();
}

function finishCurrentPair() {
    while (game.li < game.currentLeft.values.length) {
        game.resultGroup.values.push(game.currentLeft.values[game.li]);
        game.li++;
    }

    while (game.ri < game.currentRight.values.length) {
        game.resultGroup.values.push(game.currentRight.values[game.ri]);
        game.ri++;
    }

    game.mergedThisRound.push(copyGroup(game.resultGroup));

    chooseLeft.disabled = true;
    chooseRight.disabled = true;

    mergeMessage.textContent = "這一組合併完成，剩下元素已補上。";

    game.currentLeft = null;
    game.currentRight = null;
    game.resultGroup = null;
    game.li = 0;
    game.ri = 0;

    startNextPair();
}

function showHint() {
    if (!game) return;

    if (game.phase === "split") {
        mergeMessage.textContent = "Merge Sort 會先一直切成兩半，直到每組只剩一個元素。";
        return;
    }

    if (game.phase === "merge" && !game.finished) {
        const lv = getLeftValue();
        const rv = getRightValue();
        const correct = getCorrectSide();

        if (lv !== null && rv !== null) {
            mergeMessage.textContent =
                `提示：左邊是 ${lv}，右邊是 ${rv}，應該選${correct === "left" ? "左邊較小" : "右邊較小"}。`;
        } else if (lv === null) {
            mergeMessage.textContent = `提示：左邊已用完，所以選右邊 ${rv}。`;
        } else {
            mergeMessage.textContent = `提示：右邊已用完，所以選左邊 ${lv}。`;
        }
    }
}

function updateCompareText() {
    if (!game) {
        mergeCompareText.textContent = "尚未開始";
        return;
    }

    if (game.phase === "split") {
        mergeCompareText.textContent = "目前還在分割";
        return;
    }

    if (game.phase === "done") {
        mergeCompareText.textContent = "比較完成";
        return;
    }

    const lv = getLeftValue();
    const rv = getRightValue();

    if (lv === null && rv === null) {
        mergeCompareText.textContent = "本組完成";
    } else if (lv === null) {
        mergeCompareText.textContent = `左邊已用完，剩右邊 ${rv}`;
    } else if (rv === null) {
        mergeCompareText.textContent = `右邊已用完，剩左邊 ${lv}`;
    } else {
        mergeCompareText.textContent = `左邊 ${lv} vs 右邊 ${rv}`;
    }
}

function renderBoxes(values, extraClass = "", activeIndex = -1, activeClass = "") {
    return values.map((v, i) => {
        let cls = "merge-box";
        if (extraClass) cls += ` ${extraClass}`;
        if (i === activeIndex && activeClass) cls += ` ${activeClass}`;
        return `<div class="${cls}">${v}</div>`;
    }).join("");
}

function renderSplitPhase() {
    let html = `<div class="merge-board">`;
    html += `<div class="merge-title">分割結果</div>`;

    game.levels.forEach((level, idx) => {
        html += `<div class="merge-section">`;
        html += `<div class="merge-subtitle">第 ${idx + 1} 層</div>`;
        html += `<div class="merge-row">`;

        level.forEach(group => {
            html += `<div class="merge-row" style="margin-bottom:0;">${renderBoxes(group.values, "split-box")}</div>`;
            html += `<div style="width:18px;"></div>`;
        });

        html += `</div></div>`;
    });

    html += `</div>`;
    mergeArea.innerHTML = html;
}

function renderMergePhase() {
    let html = `<div class="merge-board">`;

    html += `<div class="merge-section">`;
    html += `<div class="merge-title">目前正在合併</div>`;

    if (game.currentLeft) {
        html += `<div class="merge-subtitle">左邊</div>`;
        html += `<div class="merge-row">`;
        html += renderBoxes(game.currentLeft.values, "", game.li, "left-active");
        html += `</div>`;
    }

    if (game.currentRight) {
        html += `<div class="merge-subtitle">右邊</div>`;
        html += `<div class="merge-row">`;
        html += renderBoxes(game.currentRight.values, "", game.ri, "right-active");
        html += `</div>`;
    }

    if (game.resultGroup) {
        html += `<div class="merge-subtitle">目前結果</div>`;
        html += `<div class="merge-row">`;
        html += renderBoxes(game.resultGroup.values, "merged-box");
        html += `</div>`;
    }

    html += `</div>`;

    if (game.mergedThisRound.length > 0) {
        html += `<div class="merge-section">`;
        html += `<div class="merge-title">本輪已完成</div>`;
        html += `<div class="merge-row">`;
        game.mergedThisRound.forEach(group => {
            html += `<div class="merge-row" style="margin-bottom:0;">${renderBoxes(group.values, "merged-box")}</div>`;
            html += `<div style="width:18px;"></div>`;
        });
        html += `</div></div>`;
    }

    html += `</div>`;
    mergeArea.innerHTML = html;
}

function renderDonePhase() {
    let html = `<div class="merge-board">`;
    html += `<div class="merge-title">最終排序結果</div>`;
    html += `<div class="merge-row">`;
    html += renderBoxes(game.groups[0].values, "done-box");
    html += `</div></div>`;
    mergeArea.innerHTML = html;
}

function render() {
    if (!game) {
        mergeArea.innerHTML = `<div class="text-muted">請先生成題目。</div>`;
        mergeStep.textContent = "0";
        mergeCompareText.textContent = "尚未開始";
        return;
    }

    mergeStep.textContent = String(game.step);
    updateCompareText();

    if (game.phase === "split") {
        renderSplitPhase();
    } else if (game.phase === "merge") {
        renderMergePhase();
    } else if (game.phase === "done") {
        renderDonePhase();
    }
}

mergeGenerate.addEventListener("click", createGame);
mergeReset.addEventListener("click", resetGame);
mergeHint.addEventListener("click", showHint);
mergeNextStage.addEventListener("click", startMerge);
chooseLeft.addEventListener("click", () => chooseSide("left"));
chooseRight.addEventListener("click", () => chooseSide("right"));

render();