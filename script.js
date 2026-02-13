const videoElement = document.getElementById("video");
const canvasElement = document.getElementById("canvas");
const canvasCtx = canvasElement.getContext("2d");
const brightnessText = document.getElementById("brightnessText");

let camera;
let brightness = 100;

// MediaPipe Hands Setup
const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
});

// When Hand Detected
hands.onResults(results => {

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    if (results.multiHandLandmarks.length > 0) {

        const landmarks = results.multiHandLandmarks[0];

        // Thumb tip = 4
        // Index tip = 8
        const thumb = landmarks[4];
        const index = landmarks[8];

        // Distance formula
        const distance = Math.sqrt(
            Math.pow(index.x - thumb.x, 2) +
            Math.pow(index.y - thumb.y, 2)
        );

        // Map distance to brightness (0 - 200)
        brightness = Math.min(200, Math.max(20, Math.floor(distance * 400)));

        videoElement.style.filter = `brightness(${brightness}%)`;
        brightnessText.innerText = "Brightness: " + brightness + "%";

        changeBackgroundColor(brightness);
    }

    canvasCtx.restore();
});

// Start Camera
function startCamera() {

    camera = new Camera(videoElement, {
        onFrame: async () => {
            await hands.send({ image: videoElement });
        },
        width: 800,
        height: 600
    });

    camera.start();
}

// Stop Camera
function stopCamera() {
    if (camera) {
        camera.stop();
    }
    videoElement.srcObject = null;
}

// Full Screen
function toggleFullScreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
}

// Creative Background Color
function changeBackgroundColor(value) {

    let red = Math.min(255, value * 2);
    let blue = Math.max(0, 255 - value * 2);
    let green = 80;

    document.body.style.background =
        `linear-gradient(to right, rgb(${red},${green},${blue}), black)`;
}
