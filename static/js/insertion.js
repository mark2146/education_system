console.log("insertion loaded");

const barsArea = document.getElementById("insertionBarsArea");
const barCount = document.getElementById("insertionBarCount");
const countValue = document.getElementById("insertionCountValue");
const generateBtn = document.getElementById("insertionGenerateBtn");

// 如果不是 insertion 頁面就停止
if (!barsArea || !generateBtn) {
  console.log("Not insertion page");
} else {

  let arr = [];
  let i = 1;
  let draggingKey = false;

  /* =========================
     UI 事件
  ========================= */

  barCount.oninput = function () {
    countValue.innerText = this.value;
  };

  generateBtn.onclick = function () {
    generateBars();
  };

  /* =========================
     產生不重複資料
  ========================= */

  function generateBars() {

    arr = [];
    const used = new Set();

    while (arr.length < Number(barCount.value)) {

      const value = Math.floor(Math.random() * 200) + 20;

      if (!used.has(value)) {
        used.add(value);
        arr.push(value);
      }
    }

    i = 1;
    draggingKey = false;
    renderBars();
  }

  /* =========================
     插入驗證核心
  ========================= */

  function tryInsert(toIdx) {

    const keyVal = arr[i];

    const newArr = arr.slice();
    newArr.splice(i, 1);
    newArr.splice(toIdx, 0, keyVal);

    const sortedPrefix = arr.slice(0, i + 1).sort((a, b) => a - b);
    const correctIndex = sortedPrefix.indexOf(keyVal);

    if (correctIndex === i) {

      if (toIdx === i) {
        arr = newArr;
        i++;
      } else {
        alert("這個 key 本來就在正確位置，不需要移動！");
        renderBars();
        return;
      }

    } else {

      if (toIdx === correctIndex) {
        arr = newArr;
        i++;
      } else {
        alert("插入位置錯誤，請插到正確排序位置！");
        renderBars();
        return;
      }
    }

    if (i >= arr.length) {
      setTimeout(() => alert("排序完成！"), 100);
    }

    renderBars();
  }

  /* =========================
     畫面渲染
  ========================= */

  function renderBars() {

    barsArea.innerHTML = "";

    arr.forEach((value, index) => {

      // ===== wrapper (包含數字 + bar) =====
      const wrapper = document.createElement("div");
      wrapper.style.display = "flex";
      wrapper.style.flexDirection = "column";
      wrapper.style.alignItems = "center";

      // ===== 數字 label =====
      const label = document.createElement("div");
      label.innerText = value;
      label.style.fontSize = "12px";
      label.style.marginBottom = "4px";

      // ===== bar =====
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.height = value + "px";
      bar.dataset.index = index;

      if (index < i) bar.classList.add("sorted");

      if (index === i && i < arr.length) {

        bar.classList.add("key");
        bar.draggable = true;

        bar.addEventListener("dragstart", (e) => {
          draggingKey = true;
          e.dataTransfer.setData("text/plain", String(i));
        });

        bar.addEventListener("dragend", () => {
          draggingKey = false;
          renderBars();
        });

      } else {
        bar.draggable = false;
      }

      bar.addEventListener("dragover", (e) => {
        if (!draggingKey) return;
        const targetIdx = Number(bar.dataset.index);
        if (targetIdx <= i) {
          e.preventDefault();
          clearDropHints();
          bar.classList.add("drop-hint");
        }
      });

      bar.addEventListener("dragleave", () => {
        bar.classList.remove("drop-hint");
      });

      bar.addEventListener("drop", (e) => {

        if (!draggingKey) return;
        e.preventDefault();
        clearDropHints();

        const fromIdx = Number(e.dataTransfer.getData("text/plain"));
        const toIdx = Number(bar.dataset.index);

        if (fromIdx !== i || toIdx > i) {
          alert("只能插入到左側已排序區間！");
          renderBars();
          return;
        }

        tryInsert(toIdx);
      });

      wrapper.appendChild(label);
      wrapper.appendChild(bar);
      barsArea.appendChild(wrapper);
    });

    ensureLeftDropZone();
  }

  /* =========================
     最左側 drop 區
  ========================= */

  function ensureLeftDropZone() {

    if (i >= arr.length) return;

    const zone = document.createElement("div");
    zone.style.width = "10px";
    zone.style.height = "260px";
    zone.style.marginRight = "2px";

    zone.addEventListener("dragover", (e) => {
      if (!draggingKey) return;
      e.preventDefault();
      clearDropHints();
      zone.classList.add("drop-hint");
    });

    zone.addEventListener("dragleave", () => {
      zone.classList.remove("drop-hint");
    });

    zone.addEventListener("drop", (e) => {

      if (!draggingKey) return;
      e.preventDefault();
      zone.classList.remove("drop-hint");

      const fromIdx = Number(e.dataTransfer.getData("text/plain"));
      if (fromIdx !== i) return;

      tryInsert(0);
    });

    barsArea.insertBefore(zone, barsArea.firstChild);
  }

  function clearDropHints() {
    barsArea.querySelectorAll(".drop-hint")
      .forEach(el => el.classList.remove("drop-hint"));
  }
}
