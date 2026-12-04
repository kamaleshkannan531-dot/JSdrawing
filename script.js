const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const toolEl = document.getElementById("tool");
const colorEl = document.getElementById("color");
const sizeEl = document.getElementById("size");
const sizeVal = document.getElementById("sizeVal");
const eraseBtn = document.getElementById("eraseBtn");
const clearBtn = document.getElementById("clearBtn");

let drawing = false, erasing = false, startX = 0, startY = 0, snapshot = null;

function clearCanvas() {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}
clearCanvas();

function getPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (canvas.width / r.width),
    y: (e.clientY - r.top) * (canvas.height / r.height),
  };
}

sizeEl.oninput = () => { sizeVal.textContent = sizeEl.value + "px"; };
toolEl.onchange = () => { erasing = false; eraseBtn.classList.remove("active"); };
eraseBtn.onclick = () => { erasing = !erasing; eraseBtn.classList.toggle("active", erasing); };
clearBtn.onclick = clearCanvas;

canvas.onpointerdown = (e) => {
  drawing = true;
  const p = getPos(e);
  startX = p.x;
  startY = p.y;
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  ctx.moveTo(startX, startY);
};

canvas.onpointermove = (e) => {
  if (!drawing) return;
  const p = getPos(e);
  const mode = erasing ? "freehand" : toolEl.value;
  ctx.lineWidth = sizeEl.value;
  ctx.lineCap = "round";
  ctx.strokeStyle = erasing ? "#ffffff" : colorEl.value;

  if (mode === "freehand") {
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    return;
  }

  ctx.putImageData(snapshot, 0, 0);
  ctx.beginPath();
  if (mode === "line") {
    ctx.moveTo(startX, startY);
    ctx.lineTo(p.x, p.y);
  } else if (mode === "rectangle") {
    ctx.rect(startX, startY, p.x - startX, p.y - startY);
  } else if (mode === "circle") {
    ctx.arc(startX, startY, Math.hypot(p.x - startX, p.y - startY), 0, Math.PI * 2);
  }
  ctx.stroke();
};

window.onpointerup = () => { drawing = false; };
