// script.js
document.addEventListener("DOMContentLoaded", () => {
    const wordmarkElement = document.getElementById("wordmark");
    const phrases = ["AIM.", "I AM.", "I AM AIM."];
    let currentIndex = 0;
    const hawk = document.getElementById("hawk");
    let isAnimating = false;
    let terrainMap = [];
    let canvasOffsetLeft = 0;
    let canvasOffsetTop = 0;
    
    // Create an offscreen canvas for terrain generation
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    
    const setWordmarkText = (text) => {
        wordmarkElement.textContent = text;
        generateTerrainMap(text);
    };

    const generateTerrainMap = (text) => {
        // Match the CSS styling for the wordmark
        const fontSize = "8rem";
        const fontFamily = '"Baskerville", "Georgia", "Times New Roman", serif';
        const font = `normal ${fontSize} ${fontFamily}`;
        
        ctx.font = font;
        // Measure text
        const metrics = ctx.measureText(text);
        const width = Math.ceil(metrics.width) + 20;
        const height = 250; // ample height for 8rem text
        
        canvas.width = width;
        canvas.height = height;
        
        // Render text
        ctx.clearRect(0, 0, width, height);
        ctx.font = font;
        ctx.fillStyle = "black";
        ctx.textBaseline = "top";
        ctx.fillText(text, 10, 50); // offset slightly

        // Get pixel data
        const imageData = ctx.getImageData(0, 0, width, height).data;
        terrainMap = new Array(width).fill(height); // default to bottom

        // Scan columns from right to left to find the first opaque pixel (the top contour)
        for (let x = 0; x < width; x++) {
            for (let y = 0; y < height; y++) {
                const alphaIndex = (y * width + x) * 4 + 3;
                if (imageData[alphaIndex] > 50) {
                    terrainMap[x] = y;
                    break;
                }
            }
        }

        // We need to map the canvas coordinates to screen coordinates
        const rect = wordmarkElement.getBoundingClientRect();
        canvasOffsetLeft = rect.left - 10; // subtract the 10px offset we used in fillText
        canvasOffsetTop = rect.top - 50; 
    };

    setWordmarkText(phrases[0]);

    // Hawk Animation Logic
    const animateHawk = () => {
        if (isAnimating) return;
        isAnimating = true;
        
        hawk.style.opacity = 1;
        
        // Start far right, move left
        const startX = window.innerWidth + 50;
        const endX = -100;
        
        const distance = startX - endX;
        const speed = 40; // 40 pixels per second. Very slow, deliberate walk.
        const duration = distance / speed * 1000; // ~30+ seconds depending on screen width
        
        let startTime = null;

        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = (timestamp - startTime) / duration;

            if (progress >= 1) {
                hawk.style.opacity = 0;
                isAnimating = false;
                return;
            }

            // Current screen X (moving right to left)
            const currentX = startX - (distance * progress);
            
            // Map screen X to canvas terrain map X
            // Hawk is facing left, so its "feet" are roughly at the center or front
            const hawkCenter = currentX + 40; // width is 80, center is 40
            const localX = Math.floor(hawkCenter - canvasOffsetLeft);
            
            let targetY;

            // If we are over the text, use the terrain map
            if (localX >= 0 && localX < terrainMap.length) {
                const terrainLocalY = terrainMap[localX];
                
                // If it's the default height (no pixel found, e.g., a space), walk on the baseline
                if (terrainLocalY === canvas.height) {
                    targetY = canvasOffsetTop + 200; // arbitrary baseline
                } else {
                    targetY = canvasOffsetTop + terrainLocalY;
                }
            } else {
                // Not over text (entering or exiting screen), walk on baseline
                targetY = canvasOffsetTop + 200;
            }

            // The targetY is where the feet should touch.
            // Offset by the hawk's height so its feet are on the ground.
            const hawkHeight = 80;
            // Add a small offset to perfectly align the visual feet with the top pixel
            const yPos = targetY - hawkHeight + 10; 

            // Smooth out the vertical movement so it doesn't jitter pixel-by-pixel
            // Since it walks, small bumps are fine, but large drops should ease
            if (!window.lastHawkY) window.lastHawkY = yPos;
            window.lastHawkY += (yPos - window.lastHawkY) * 0.1;

            hawk.style.transform = `translate(${currentX}px, ${window.lastHawkY}px) scaleX(-1)`;
            
            requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
    };

    // Cycle text every 45 seconds to give the bear/hawk time to walk across
    setInterval(() => {
        // Only cycle if not animating
        if (isAnimating) return;

        wordmarkElement.style.opacity = 0;
        
        setTimeout(() => {
            currentIndex = (currentIndex + 1) % phrases.length;
            setWordmarkText(phrases[currentIndex]);
            wordmarkElement.style.opacity = 1;
            
            // Start hawk animation
            setTimeout(animateHawk, 1000);
            
        }, 800);
    }, 45000); 

    // Initial hawk animation
    setTimeout(animateHawk, 1000);

    // Cycle text every 6 seconds
    setInterval(() => {
        wordmarkElement.style.opacity = 0;
        
        setTimeout(() => {
            currentIndex = (currentIndex + 1) % phrases.length;
            setWordmarkText(phrases[currentIndex]);
            wordmarkElement.style.opacity = 1;
            
            // Start hawk animation shortly after text appears
            setTimeout(animateHawk, 500);
            
        }, 800);
    }, 6000); 

    // Initial hawk animation
    setTimeout(animateHawk, 1000);

    // Click to reveal identity list
    const revealBtn = document.getElementById("reveal-btn");
    const identityList = document.getElementById("identity-list");

    revealBtn.addEventListener("click", () => {
        identityList.classList.toggle("hidden");
        if (identityList.classList.contains("hidden")) {
            revealBtn.textContent = "Who";
        } else {
            revealBtn.textContent = "Close";
        }
    });
});
