console.log("bubble loaded");

const barsArea = document.getElementById("bubbleBarsArea");
const barCount = document.getElementById("bubbleBarCount");
const countValue = document.getElementById("bubbleCountValue");
const generateBtn = document.getElementById("bubbleGenerateBtn");

// 如果不是 Bubble 頁面就停止
if (!barsArea || !generateBtn) {
    console.log("Not bubble page");
} else {

    let bars = [];
    let currentIndex = 0;
    let sortedBoundary = 0;
    let selected = null;

    /* 初始化 */
    countValue.innerText = barCount.value;

    barCount.addEventListener("input", () => {
        countValue.innerText = barCount.value;
    });

    generateBtn.addEventListener("click", generateBars);

    /* =========================
       產生不重複資料
    ========================= */

    function generateBars() {

        const count = parseInt(barCount.value);
        bars = [];
        const used = new Set();

        while (bars.length < count) {

            const value = Math.floor(Math.random() * 90) + 10;

            if (!used.has(value)) {
                used.add(value);
                bars.push(value);
            }
        }

        currentIndex = 0;
        sortedBoundary = count;
        selected = null;

        renderBars();
    }

    function renderBars() {

        barsArea.innerHTML = "";

        bars.forEach((value, index) => {

            const wrapper = document.createElement("div");
            wrapper.style.display = "flex";
            wrapper.style.flexDirection = "column";
            wrapper.style.alignItems = "center";

            const label = document.createElement("div");
            label.innerText = value;
            label.style.fontSize = "12px";
            label.style.marginBottom = "4px";

            const bar = document.createElement("div");
            bar.style.width = "30px";
            bar.style.height = value * 2 + "px";
            bar.style.cursor = "pointer";

            if (index >= sortedBoundary) {
                bar.style.background = "#6ab04c";
            }
            else if (index === currentIndex || index === currentIndex + 1) {
                bar.style.background = "#f5b041";
            }
            else {
                bar.style.background = "#8faadc";
            }

            if (selected === index) {
                bar.style.background = "#d98880";
            }

            bar.addEventListener("click", () => handleClick(index));

            wrapper.appendChild(label);
            wrapper.appendChild(bar);
            barsArea.appendChild(wrapper);
        });
    }

    function handleClick(index) {

        if (sortedBoundary <= 1) return;

        if (index !== currentIndex && index !== currentIndex + 1) {
            alert("請點擊目前高亮的兩個元素！");
            return;
        }

        if (selected === null) {

            if (index !== currentIndex) {
                alert("請先點左邊的元素！");
                return;
            }

            selected = index;
            renderBars();
            return;
        }

        if (selected === currentIndex) {

            if (index === currentIndex) {
                if (bars[currentIndex] > bars[currentIndex + 1]) {
                    alert("這裡應該交換！");
                    return;
                }
            }
            else {
                if (bars[currentIndex] > bars[currentIndex + 1]) {
                    [bars[currentIndex], bars[currentIndex + 1]] =
                        [bars[currentIndex + 1], bars[currentIndex]];
                } else {
                    alert("這裡不需要交換！");
                    return;
                }
            }

            selected = null;
            currentIndex++;

            if (currentIndex >= sortedBoundary - 1) {
                sortedBoundary--;
                currentIndex = 0;
            }

            renderBars();

            if (sortedBoundary <= 1) {
                setTimeout(() => alert("排序完成！"), 100);
            }
        }
    }
}
