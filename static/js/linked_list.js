const valueInput = document.getElementById("valueInput");
const appendBtn = document.getElementById("appendBtn");
const prependBtn = document.getElementById("prependBtn");
const deleteBtn = document.getElementById("deleteBtn");
const searchBtn = document.getElementById("searchBtn");
const clearBtn = document.getElementById("clearBtn");

const listContainer = document.getElementById("listContainer");
const listHint = document.getElementById("listHint");
const listState = document.getElementById("listState");

let linkedListData = [];
let highlightedValue = null;

function renderLinkedList() {
    listContainer.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.style.display = "flex";
    wrapper.style.alignItems = "center";
    wrapper.style.flexWrap = "wrap";
    wrapper.style.gap = "8px";

    const headLabel = document.createElement("span");
    headLabel.textContent = "HEAD";
    headLabel.style.fontWeight = "bold";
    wrapper.appendChild(headLabel);

    const headArrow = document.createElement("span");
    headArrow.textContent = "→";
    headArrow.style.fontWeight = "bold";
    wrapper.appendChild(headArrow);

    if (linkedListData.length === 0) {
        const nullLabel = document.createElement("span");
        nullLabel.textContent = "NULL";
        nullLabel.style.fontWeight = "bold";
        wrapper.appendChild(nullLabel);

        listState.textContent = "HEAD → NULL";
        listContainer.appendChild(wrapper);
        return;
    }

    linkedListData.forEach((value, index) => {
        const node = document.createElement("div");
        node.style.display = "inline-flex";
        node.style.alignItems = "center";
        node.style.justifyContent = "center";
        node.style.minWidth = "64px";
        node.style.height = "48px";
        node.style.padding = "0 14px";
        node.style.border = "2px solid #333";
        node.style.borderRadius = "10px";
        node.style.background = value === highlightedValue ? "#198754" : "#fff";
        node.style.color = value === highlightedValue ? "#fff" : "#000";
        node.style.fontWeight = "bold";
        node.textContent = value;

        wrapper.appendChild(node);

        const arrow = document.createElement("span");
        arrow.textContent = "→";
        arrow.style.fontWeight = "bold";
        wrapper.appendChild(arrow);

        if (index === linkedListData.length - 1) {
            const nullLabel = document.createElement("span");
            nullLabel.textContent = "NULL";
            nullLabel.style.fontWeight = "bold";
            wrapper.appendChild(nullLabel);
        }
    });

    listState.textContent = "HEAD → " + linkedListData.join(" → ") + " → NULL";
    listContainer.appendChild(wrapper);
}

function getInputValue() {
    const value = parseInt(valueInput.value, 10);
    if (isNaN(value)) return null;
    return value;
}

appendBtn.addEventListener("click", () => {
    const value = getInputValue();
    if (value === null) {
        listHint.textContent = "請輸入有效整數";
        return;
    }

    linkedListData.push(value);
    highlightedValue = null;
    listHint.textContent = `已在尾端插入 ${value}`;
    valueInput.value = "";
    renderLinkedList();
});

prependBtn.addEventListener("click", () => {
    const value = getInputValue();
    if (value === null) {
        listHint.textContent = "請輸入有效整數";
        return;
    }

    linkedListData.unshift(value);
    highlightedValue = null;
    listHint.textContent = `已在頭部插入 ${value}`;
    valueInput.value = "";
    renderLinkedList();
});

deleteBtn.addEventListener("click", () => {
    const value = getInputValue();
    if (value === null) {
        listHint.textContent = "請輸入有效整數";
        return;
    }

    const idx = linkedListData.indexOf(value);
    if (idx === -1) {
        listHint.textContent = `找不到 ${value}，無法刪除`;
        return;
    }

    linkedListData.splice(idx, 1);
    highlightedValue = null;
    listHint.textContent = `已刪除第一個值為 ${value} 的節點`;
    valueInput.value = "";
    renderLinkedList();
});

searchBtn.addEventListener("click", () => {
    const value = getInputValue();
    if (value === null) {
        listHint.textContent = "請輸入有效整數";
        return;
    }

    if (!linkedListData.includes(value)) {
        highlightedValue = null;
        listHint.textContent = `Linked List 中不存在 ${value}`;
        renderLinkedList();
        return;
    }

    highlightedValue = value;
    listHint.textContent = `已找到 ${value}`;
    renderLinkedList();
});

clearBtn.addEventListener("click", () => {
    linkedListData = [];
    highlightedValue = null;
    listHint.textContent = "Linked List 已清空";
    renderLinkedList();
});

renderLinkedList();