const quickBarCount = document.getElementById("quickBarCount");
const quickCountValue = document.getElementById("quickCountValue");
const quickGenerateBtn = document.getElementById("quickGenerateBtn");
const quickHintBtn = document.getElementById("quickHintBtn");
const quickSkipBtn = document.getElementById("quickSkipBtn");
const quickResetBtn = document.getElementById("quickResetBtn");

const quickMessage = document.getElementById("quickMessage");
const quickPointerArea = document.getElementById("quickPointerArea");
const quickCellsArea = document.getElementById("quickCellsArea");
const quickIndexArea = document.getElementById("quickIndexArea");

const quickRangeText = document.getElementById("quickRangeText");
const quickPivotText = document.getElementById("quickPivotText");
const quickStepText = document.getElementById("quickStepText");
const quickMistakeText = document.getElementById("quickMistakeText");

const actionButtons = document.querySelectorAll(".quickActionBtn");

quickBarCount.addEventListener("input", () => {
    quickCountValue.textContent = quickBarCount.value;
});

let game = null;

function createRandomArray(n) {
    const arr = [];
    while (arr.length < n) {
        const value = Math.floor(Math.random() * 90) + 10;
        if (!arr.includes(value)) arr.push(value);
    }
    return arr;
}

function swap(arr, i, j) {
    [arr[i], arr[j]] = [arr[j], arr[i]];
}

function createNewGame() {
    const n = Number(quickBarCount.value);
    const arr = createRandomArray(n);

    game = {
        original: [...arr],
        arr: [...arr],
        mistakes: 0,
        sorted: new Array(n).fill(false),
        stack: [{ left: 0, right: n - 1 }],
        current: null,
        finished: false,
        stepCount: 0
    };

    startNextPartition();
    renderAll();
    enableControls(true);
    setMessage("請觀察目前區間，判斷下一步。", "primary");
}

function resetCurrentGame() {
    if (!game) return;

    game.arr = [...game.original];
    game.mistakes = 0;
    game.sorted = new Array(game.arr.length).fill(false);
    game.stack = [{ left: 0, right: game.arr.length - 1 }];
    game.current = null;
    game.finished = false;
    game.stepCount = 0;

    startNextPartition();
    renderAll();
    enableControls(true);
    setMessage("已重新開始此題。", "primary");
}

function enableControls(enabled) {
    actionButtons.forEach(btn => btn.disabled = !enabled);
    quickHintBtn.disabled = !enabled;
    quickSkipBtn.disabled = !enabled;
    quickResetBtn.disabled = !game;
}

function setMessage(text, type = "primary") {
    quickMessage.className = `mb-3 fw-bold text-${type}`;
    quickMessage.textContent = text;
}

function markSingleAsSorted(index) {
    if (index >= 0 && index < game.sorted.length) {
        game.sorted[index] = true;
    }
}

function startNextPartition() {
    while (game.stack.length > 0) {
        const seg = game.stack.pop();
        const left = seg.left;
        const right = seg.right;

        if (left > right) continue;

        if (left === right) {
            markSingleAsSorted(left);
            continue;
        }

        game.current = {
            leftBound: left,
            rightBound: right,
            pivotIndex: left,
            pivotValue: game.arr[left],
            L: left + 1,
            R: right,
            phase: "scan",
            lastActionText: "新的 partition 開始"
        };
        return;
    }

    game.current = null;
    game.finished = true;
    for (let i = 0; i < game.sorted.length; i++) {
        game.sorted[i] = true;
    }
    enableControls(false);
    quickResetBtn.disabled = false;
    setMessage("恭喜！整個 Quick Sort 已完成。", "success");
}

function getCorrectAction() {
    if (!game || !game.current) return null;

    const c = game.current;
    const arr = game.arr;
    const pivot = c.pivotValue;

    if (c.L <= c.R && arr[c.L] <= pivot) {
        return {
            action: "moveL",
            reason: `L 指到 ${arr[c.L]}，因為 ${arr[c.L]} ≤ Pivot(${pivot})，所以 L 要往右移。`
        };
    }

    if (c.L <= c.R && arr[c.R] >= pivot) {
        return {
            action: "moveR",
            reason: `R 指到 ${arr[c.R]}，因為 ${arr[c.R]} ≥ Pivot(${pivot})，所以 R 要往左移。`
        };
    }

    if (c.L < c.R) {
        return {
            action: "swap",
            reason: `L 指到 ${arr[c.L]}（大於 Pivot），R 指到 ${arr[c.R]}（小於 Pivot），所以要交換。`
        };
    }

    return {
        action: "placePivot",
        reason: `現在 L 與 R 已交錯或碰到，partition 完成，應該讓 Pivot 和 R 交換歸位。`
    };
}

function applyAction(action) {
    if (!game || !game.current || game.finished) return;

    const c = game.current;
    const arr = game.arr;
    game.stepCount++;

    if (action === "moveL") {
        const oldValue = arr[c.L];
        c.L++;
        c.lastActionText = `L 右移，因為 ${oldValue} ≤ Pivot(${c.pivotValue})`;
        setMessage(`正確：L 右移。因為 ${oldValue} ≤ Pivot(${c.pivotValue})。`, "success");
    }
    else if (action === "moveR") {
        const oldValue = arr[c.R];
        c.R--;
        c.lastActionText = `R 左移，因為 ${oldValue} ≥ Pivot(${c.pivotValue})`;
        setMessage(`正確：R 左移。因為 ${oldValue} ≥ Pivot(${c.pivotValue})。`, "success");
    }
    else if (action === "swap") {
        const leftValue = arr[c.L];
        const rightValue = arr[c.R];
        swap(arr, c.L, c.R);
        c.lastActionText = `交換 ${leftValue} 和 ${rightValue}`;
        setMessage(`正確：交換 ${leftValue} 和 ${rightValue}。`, "success");
    }
    else if (action === "placePivot") {
        const oldPivotIndex = c.pivotIndex;
        const finalPivotIndex = c.R;
        const pivotValue = c.pivotValue;

        swap(arr, oldPivotIndex, finalPivotIndex);
        game.sorted[finalPivotIndex] = true;

        const leftSeg = { left: c.leftBound, right: finalPivotIndex - 1 };
        const rightSeg = { left: finalPivotIndex + 1, right: c.rightBound };

        if (rightSeg.left <= rightSeg.right) {
            game.stack.push(rightSeg);
        }
        if (leftSeg.left <= leftSeg.right) {
            game.stack.push(leftSeg);
        }

        game.current = null;
        startNextPartition();

        if (!game.finished) {
            setMessage(`正確：Pivot(${pivotValue}) 已歸位到 index ${finalPivotIndex}，接著處理下一個區間。`, "success");
        }
    }

    renderAll();
}

function handleUserAction(action) {
    if (!game || !game.current || game.finished) return;

    const correct = getCorrectAction();
    if (!correct) return;

    if (action === correct.action) {
        applyAction(action);
    } else {
        game.mistakes++;
        quickMistakeText.textContent = game.mistakes;
        setMessage(`答錯了：${correct.reason}`, "danger");
        renderAll();
    }
}

function showHint() {
    if (!game || !game.current || game.finished) return;
    const correct = getCorrectAction();
    setMessage(`提示：${correct.reason}`, "warning");
}

function skipStep() {
    if (!game || !game.current || game.finished) return;
    const correct = getCorrectAction();
    setMessage(`已跳過：${correct.reason}`, "secondary");
    applyAction(correct.action);
}

function renderAll() {
    renderStatus();
    renderPointers();
    renderCells();
    renderIndexes();
}

function renderStatus() {
    if (!game) {
        quickRangeText.textContent = "尚未開始";
        quickPivotText.textContent = "尚未開始";
        quickStepText.textContent = "請先生成題目";
        quickMistakeText.textContent = "0";
        return;
    }

    quickMistakeText.textContent = game.mistakes;

    if (!game.current) {
        if (game.finished) {
            quickRangeText.textContent = "全部完成";
            quickPivotText.textContent = "無";
            quickStepText.textContent = "排序完成";
        }
        return;
    }

    const c = game.current;
    quickRangeText.textContent = `${c.leftBound} ~ ${c.rightBound}`;
    quickPivotText.textContent = `index ${c.pivotIndex}，值 = ${c.pivotValue}`;
    quickStepText.textContent = `目前在做 partition：先移 L / R，必要時交換，最後 Pivot 歸位`;
}

function renderPointers() {
    if (!game) {
        quickPointerArea.innerHTML = "";
        return;
    }

    const arr = game.arr;
    const c = game.current;

    let html = `<div class="d-flex flex-row flex-wrap gap-2 align-items-end">`;

    for (let i = 0; i < arr.length; i++) {
        let label = "&nbsp;";
        let color = "#6c757d";

        if (c) {
            if (i === c.pivotIndex) {
                label = "P";
                color = "#6f42c1";
            }

            if (i === c.L && c.L <= c.rightBound) {
                label = (label === "&nbsp;") ? "L" : "P/L";
                color = "#0d6efd";
            }

            if (i === c.R && c.R >= c.leftBound + 1) {
                label = (label === "&nbsp;") ? "R" : label + "/R";
                color = "#fd7e14";
            }

            if (i === c.L && i === c.R) {
                label = "L/R";
                color = "#dc3545";
            }
        }

        html += `
            <div style="width:70px; text-align:center; font-weight:bold; color:${color};">
                ${label}
            </div>
        `;
    }

    html += `</div>`;
    quickPointerArea.innerHTML = html;
}

function renderCells() {
    if (!game) {
        quickCellsArea.innerHTML = "";
        return;
    }

    const arr = game.arr;
    const c = game.current;

    let html = `<div class="d-flex flex-row flex-wrap gap-2">`;

    for (let i = 0; i < arr.length; i++) {
        let bg = "#f8f9fa";
        let border = "2px solid #ced4da";
        let tag = "";

        if (game.sorted[i]) {
            bg = "#d1e7dd";
            border = "2px solid #198754";
            tag = `<div style="font-size:12px; color:#198754;">完成</div>`;
        }

        if (c && i >= c.leftBound && i <= c.rightBound && !game.sorted[i]) {
            bg = "#ffffff";
            border = "2px solid #adb5bd";
        }

        if (c && i === c.pivotIndex) {
            bg = "#e6d5ff";
            border = "3px solid #6f42c1";
            tag = `<div style="font-size:12px; color:#6f42c1;">Pivot</div>`;
        }

        if (c && i === c.L && c.L <= c.rightBound) {
            border = "3px solid #0d6efd";
            tag = `<div style="font-size:12px; color:#0d6efd;">L</div>`;
        }

        if (c && i === c.R && c.R >= c.leftBound + 1) {
            border = "3px solid #fd7e14";
            tag = `<div style="font-size:12px; color:#fd7e14;">R</div>`;
        }

        if (c && i === c.L && i === c.R) {
            border = "3px solid #dc3545";
            tag = `<div style="font-size:12px; color:#dc3545;">L/R</div>`;
        }

        html += `
            <div
                style="
                    width:70px;
                    height:70px;
                    border-radius:12px;
                    border:${border};
                    background:${bg};
                    display:flex;
                    flex-direction:column;
                    align-items:center;
                    justify-content:center;
                    font-weight:bold;
                    transition:all 0.25s ease;
                    box-shadow: 0 2px 6px rgba(0,0,0,0.08);
                "
            >
                <div style="font-size:20px;">${arr[i]}</div>
                ${tag}
            </div>
        `;
    }

    html += `</div>`;
    quickCellsArea.innerHTML = html;
}

function renderIndexes() {
    if (!game) {
        quickIndexArea.innerHTML = "";
        return;
    }

    let html = `<div class="d-flex flex-row flex-wrap gap-2 mt-2">`;
    for (let i = 0; i < game.arr.length; i++) {
        html += `
            <div style="width:70px; text-align:center; color:#6c757d; font-size:14px;">
                ${i}
            </div>
        `;
    }
    html += `</div>`;
    quickIndexArea.innerHTML = html;
}

quickGenerateBtn.addEventListener("click", createNewGame);
quickHintBtn.addEventListener("click", showHint);
quickSkipBtn.addEventListener("click", skipStep);
quickResetBtn.addEventListener("click", resetCurrentGame);

actionButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const action = btn.dataset.action;
        handleUserAction(action);
    });
});

renderAll();