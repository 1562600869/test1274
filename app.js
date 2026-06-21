const V_SOURCE = 5;

let R = 1000;
let C = 10;

let isCharging = false;
let phaseStartTime = 0;
let phaseStartVoltage = 0;
let currentVoltage = 0;

let dataPoints = [];
const MAX_POINTS = 500;

let animationStartTime = 0;
let isAnimating = false;

const circuitCanvas = document.getElementById('circuitCanvas');
const circuitCtx = circuitCanvas.getContext('2d');
const graphCanvas = document.getElementById('graphCanvas');
const graphCtx = graphCanvas.getContext('2d');

const resistanceSlider = document.getElementById('resistanceSlider');
const capacitanceSlider = document.getElementById('capacitanceSlider');
const resistanceValue = document.getElementById('resistanceValue');
const capacitanceValue = document.getElementById('capacitanceValue');
const tauValue = document.getElementById('tauValue');
const statusText = document.getElementById('statusText');
const voltageValue = document.getElementById('voltageValue');

function getTauMs() {
    return R * C / 1000;
}

function calculateVoltage(tSeconds, vStart, charging) {
    const tau = R * C * 1e-6;
    if (tau === 0) return charging ? V_SOURCE : 0;
    if (charging) {
        return V_SOURCE - (V_SOURCE - vStart) * Math.exp(-tSeconds / tau);
    } else {
        return vStart * Math.exp(-tSeconds / tau);
    }
}

function drawCircuit() {
    const ctx = circuitCtx;
    const w = circuitCanvas.width;
    const h = circuitCanvas.height;

    ctx.clearRect(0, 0, w, h);

    const leftX = 60;
    const rightX = 340;
    const topY = 60;
    const bottomY = 250;
    const midY = (topY + bottomY) / 2;

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(leftX, topY);
    ctx.lineTo(leftX, bottomY);
    ctx.stroke();

    const batteryTop = topY + 30;
    const batteryBottom = bottomY - 30;
    const batteryCenter = leftX;
    const longBar = 18;
    const shortBar = 12;
    const gap = 8;

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(batteryCenter - longBar, batteryTop);
    ctx.lineTo(batteryCenter + longBar, batteryTop);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(batteryCenter - shortBar, batteryTop + gap);
    ctx.lineTo(batteryCenter + shortBar, batteryTop + gap);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(batteryCenter - shortBar, batteryBottom - gap);
    ctx.lineTo(batteryCenter + shortBar, batteryBottom - gap);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(batteryCenter - longBar, batteryBottom);
    ctx.lineTo(batteryCenter + longBar, batteryBottom);
    ctx.stroke();

    ctx.fillStyle = '#c62828';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+', batteryCenter + 25, batteryTop + 5);
    ctx.fillText('−', batteryCenter + 25, batteryBottom + 3);
    ctx.fillStyle = '#333';
    ctx.font = '12px sans-serif';
    ctx.fillText('5V', batteryCenter, batteryTop - 10);

    const switchX = rightX - 30;
    const switchY = topY;
    const switchWidth = 50;

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;

    if (isCharging) {
        ctx.beginPath();
        ctx.moveTo(leftX, topY);
        ctx.lineTo(rightX, topY);
        ctx.stroke();

        ctx.fillStyle = '#4caf50';
        ctx.beginPath();
        ctx.arc(switchX, switchY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(switchX + switchWidth, switchY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#4caf50';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(switchX, switchY);
        ctx.lineTo(switchX + switchWidth, switchY);
        ctx.stroke();

        ctx.fillStyle = '#4caf50';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('闭合', switchX + switchWidth / 2, switchY - 15);
    } else {
        ctx.beginPath();
        ctx.moveTo(leftX, topY);
        ctx.lineTo(switchX - 10, topY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(switchX + switchWidth + 10, topY);
        ctx.lineTo(rightX, topY);
        ctx.stroke();

        ctx.fillStyle = '#f44336';
        ctx.beginPath();
        ctx.arc(switchX, switchY, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(switchX + switchWidth, switchY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#f44336';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(switchX, switchY);
        const angle = -Math.PI / 4;
        ctx.lineTo(switchX + switchWidth * Math.cos(angle), switchY + switchWidth * Math.sin(angle));
        ctx.stroke();

        ctx.fillStyle = '#f44336';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('断开', switchX + switchWidth / 2, switchY - 25);
    }

    const resistorX = rightX;
    const resistorTop = topY + 40;
    const resistorBottom = midY - 20;
    const resistorWidth = 30;

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(rightX, topY);
    ctx.lineTo(rightX, resistorTop);
    ctx.stroke();

    ctx.strokeStyle = '#ff9800';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(resistorX - resistorWidth / 2, resistorTop);
    ctx.lineTo(resistorX + resistorWidth / 2, resistorTop);
    ctx.lineTo(resistorX - resistorWidth / 2, resistorTop + 15);
    ctx.lineTo(resistorX + resistorWidth / 2, resistorTop + 30);
    ctx.lineTo(resistorX - resistorWidth / 2, resistorTop + 45);
    ctx.lineTo(resistorX + resistorWidth / 2, resistorBottom - 15);
    ctx.lineTo(resistorX - resistorWidth / 2, resistorBottom);
    ctx.lineTo(resistorX + resistorWidth / 2, resistorBottom);
    ctx.stroke();

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rightX, resistorBottom);
    ctx.lineTo(rightX, midY);
    ctx.stroke();

    ctx.fillStyle = '#333';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('R', resistorX + resistorWidth / 2 + 8, (resistorTop + resistorBottom) / 2 + 5);
    ctx.font = '11px sans-serif';
    ctx.fillText(R + ' Ω', resistorX + resistorWidth / 2 + 8, (resistorTop + resistorBottom) / 2 + 22);

    const capTop = midY + 20;
    const capBottom = bottomY - 40;
    const capWidth = 50;
    const capGap = 10;

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rightX, midY);
    ctx.lineTo(rightX, capTop);
    ctx.stroke();

    ctx.strokeStyle = '#2196f3';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(rightX - capWidth / 2, capTop);
    ctx.lineTo(rightX + capWidth / 2, capTop);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightX - capWidth / 2, capTop + capGap);
    ctx.lineTo(rightX + capWidth / 2, capTop + capGap);
    ctx.stroke();

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(rightX, capTop + capGap);
    ctx.lineTo(rightX, capBottom);
    ctx.stroke();

    ctx.fillStyle = '#333';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('C', rightX + capWidth / 2 + 8, capTop + 8);
    ctx.font = '11px sans-serif';
    ctx.fillText(C + ' μF', rightX + capWidth / 2 + 8, capTop + 23);

    ctx.beginPath();
    ctx.moveTo(rightX, bottomY);
    ctx.lineTo(leftX, bottomY);
    ctx.stroke();

    if (currentVoltage > 0.1) {
        const chargeRatio = Math.min(currentVoltage / V_SOURCE, 1);
        const plateHeight = 40;
        const chargeY = capTop + 2;

        for (let i = 0; i < 5; i++) {
            const x = rightX - capWidth / 2 + 8 + i * 9;
            const alpha = chargeRatio * (0.3 + i * 0.14);
            if (alpha > 0.05) {
                ctx.fillStyle = `rgba(255, 152, 0, ${alpha})`;
                ctx.beginPath();
                ctx.arc(x, chargeY, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (let i = 0; i < 5; i++) {
            const x = rightX - capWidth / 2 + 8 + i * 9;
            const alpha = chargeRatio * (0.3 + i * 0.14);
            if (alpha > 0.05) {
                ctx.fillStyle = `rgba(33, 150, 243, ${alpha})`;
                ctx.beginPath();
                ctx.arc(x, chargeY + capGap - 2, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    if (isCharging && currentVoltage < V_SOURCE - 0.01) {
        const time = (performance.now() - phaseStartTime) / 1000;
        const flowSpeed = 0.5 + 0.5 * Math.exp(-time / (getTauMs() / 1000));
        const electronPos = ((performance.now() * 0.05 * flowSpeed) % 100) / 100;

        const pathPoints = [
            { x: leftX + 20, y: topY },
            { x: rightX - 20, y: topY },
            { x: rightX, y: topY + 20 },
            { x: rightX, y: midY - 20 },
        ];

        let totalLen = 0;
        const segs = [];
        for (let i = 0; i < pathPoints.length - 1; i++) {
            const dx = pathPoints[i + 1].x - pathPoints[i].x;
            const dy = pathPoints[i + 1].y - pathPoints[i].y;
            const len = Math.sqrt(dx * dx + dy * dy);
            segs.push({ len, totalLen });
            totalLen += len;
        }

        for (let e = 0; e < 4; e++) {
            const pos = (electronPos + e * 0.25) % 1;
            let target = pos * totalLen;
            let px = pathPoints[0].x;
            let py = pathPoints[0].y;

            for (let i = 0; i < segs.length; i++) {
                if (target <= segs[i].len) {
                    const ratio = target / segs[i].len;
                    px = pathPoints[i].x + (pathPoints[i + 1].x - pathPoints[i].x) * ratio;
                    py = pathPoints[i].y + (pathPoints[i + 1].y - pathPoints[i].y) * ratio;
                    break;
                }
                target -= segs[i].len;
            }

            ctx.fillStyle = `rgba(255, 152, 0, ${0.6 * flowSpeed})`;
            ctx.beginPath();
            ctx.arc(px, py, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function drawGraph() {
    const ctx = graphCtx;
    const w = graphCanvas.width;
    const h = graphCanvas.height;

    ctx.clearRect(0, 0, w, h);

    const padLeft = 60;
    const padRight = 30;
    const padTop = 30;
    const padBottom = 50;
    const graphW = w - padLeft - padRight;
    const graphH = h - padTop - padBottom;

    const tauMs = getTauMs();
    const maxTime = 5 * tauMs;

    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
        const x = padLeft + (i / 5) * graphW;
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + graphH);
        ctx.stroke();
    }

    for (let i = 0; i <= 5; i++) {
        const y = padTop + (i / 5) * graphH;
        ctx.beginPath();
        ctx.moveTo(padLeft, y);
        ctx.lineTo(padLeft + graphW, y);
        ctx.stroke();
    }

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + graphH);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padLeft, padTop + graphH);
    ctx.lineTo(padLeft + graphW, padTop + graphH);
    ctx.stroke();

    ctx.fillStyle = '#333';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';

    for (let i = 0; i <= 5; i++) {
        const x = padLeft + (i / 5) * graphW;
        const timeVal = (i / 5) * maxTime;
        ctx.fillText(timeVal.toFixed(0), x, padTop + graphH + 20);
        ctx.font = '10px sans-serif';
        ctx.fillText(i + 'τ', x, padTop + graphH + 38);
        ctx.font = '12px sans-serif';
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let i = 0; i <= 5; i++) {
        const y = padTop + (1 - i / 5) * graphH;
        ctx.fillText((V_SOURCE * i / 5).toFixed(1) + 'V', padLeft - 10, y);
    }

    ctx.fillStyle = '#666';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('时间 t', padLeft + graphW / 2, h - 8);

    ctx.save();
    ctx.translate(15, padTop + graphH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('电压 Vc', 0, 0);
    ctx.restore();

    if (dataPoints.length > 1) {
        ctx.strokeStyle = isCharging ? '#4caf50' : '#f44336';
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        ctx.beginPath();

        let started = false;
        for (let i = 0; i < dataPoints.length; i++) {
            const pt = dataPoints[i];
            const x = padLeft + (pt.t / maxTime) * graphW;
            const y = padTop + (1 - pt.v / V_SOURCE) * graphH;

            if (x < padLeft || x > padLeft + graphW) continue;

            if (!started) {
                ctx.moveTo(x, y);
                started = true;
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.stroke();
    }

    const currentTime = (performance.now() - phaseStartTime) / 1000 * 1000;
    const v = currentVoltage;
    const dotX = padLeft + (currentTime / maxTime) * graphW;
    const dotY = padTop + (1 - v / V_SOURCE) * graphH;

    if (dotX >= padLeft && dotX <= padLeft + graphW) {
        ctx.fillStyle = isCharging ? '#2e7d32' : '#c62828';
        ctx.beginPath();
        ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        const label = v.toFixed(2) + 'V';
        ctx.font = 'bold 12px sans-serif';
        const labelW = ctx.measureText(label).width + 10;
        const labelX = Math.min(dotX + 10, padLeft + graphW - labelW);
        const labelY = Math.max(dotY - 20, padTop + 5);

        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(labelX, labelY - 12, labelW, 18);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(label, labelX + 5, labelY - 10);
    }
}

function updateUI() {
    resistanceValue.textContent = R;
    capacitanceValue.textContent = C;
    tauValue.textContent = getTauMs().toFixed(1);
    voltageValue.textContent = currentVoltage.toFixed(2) + ' V';

    if (isCharging) {
        statusText.textContent = '充电中';
        statusText.className = 'status-text charging';
    } else {
        statusText.textContent = '放电中';
        statusText.className = 'status-text discharging';
    }
}

function animate(now) {
    const tSeconds = (now - phaseStartTime) / 1000;
    currentVoltage = calculateVoltage(tSeconds, phaseStartVoltage, isCharging);

    dataPoints.push({ t: tSeconds * 1000, v: currentVoltage });
    if (dataPoints.length > MAX_POINTS) {
        dataPoints.shift();
    }

    drawCircuit();
    drawGraph();
    updateUI();

    if (isAnimating) {
        requestAnimationFrame(animate);
    }
}

function toggleSwitch() {
    const now = performance.now();
    phaseStartVoltage = currentVoltage;
    phaseStartTime = now;
    isCharging = !isCharging;

    const baseTime = (now - animationStartTime) / 1000 * 1000;
    dataPoints = [];
    dataPoints.push({ t: 0, v: phaseStartVoltage });

    if (!isAnimating) {
        isAnimating = true;
        animationStartTime = now;
        requestAnimationFrame(animate);
    }
}

circuitCanvas.addEventListener('click', function (e) {
    const rect = circuitCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const switchX = 340 - 30;
    const switchY = 60;
    const switchWidth = 50;

    if (x >= switchX - 20 && x <= switchX + switchWidth + 20 &&
        y >= switchY - 30 && y <= switchY + 30) {
        toggleSwitch();
    }
});

function onSliderChange() {
    const now = performance.now();
    phaseStartVoltage = currentVoltage;
    phaseStartTime = now;

    dataPoints = [];
    dataPoints.push({ t: 0, v: phaseStartVoltage });

    updateUI();
}

resistanceSlider.addEventListener('input', function () {
    R = parseInt(this.value);
    onSliderChange();
});

capacitanceSlider.addEventListener('input', function () {
    C = parseInt(this.value);
    onSliderChange();
});

function init() {
    phaseStartTime = performance.now();
    animationStartTime = performance.now();
    phaseStartVoltage = 0;
    currentVoltage = 0;
    isCharging = false;
    dataPoints.push({ t: 0, v: 0 });

    drawCircuit();
    drawGraph();
    updateUI();

    isAnimating = true;
    requestAnimationFrame(animate);
}

init();
