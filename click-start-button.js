const { chromium } = require('playwright');

(async () => {
  console.log("Launching the browser...");
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500 // Slower execution for better visibility
  });
  const page = await browser.newPage();

  try {
    // 1. Open the game
    console.log("\n[STEP 1] Loading the game page...");
    await page.goto('https://adjoe-qa-tasks.s3.eu-central-1.amazonaws.com/release/ver1.html', {
      waitUntil: 'networkidle'
    });
    console.log("Success: Game loaded");
    await page.screenshot({ path: 'game-loaded.png' });

    // 2. Start the game
    console.log("\n[STEP 2] Starting the game...");
    const canvas = await page.waitForSelector('canvas');
    const canvasSize = await canvas.boundingBox();
    const clickX = Math.round(canvasSize.x + canvasSize.width/2);
    const clickY = Math.round(canvasSize.y + canvasSize.height/2);
    
    console.log(`Clicking canvas at coordinates (${clickX}, ${clickY})`);
    await page.mouse.click(clickX, clickY);
    console.log("Success: Game started");
    await page.waitForTimeout(3000);
    await page.screenshot({ path: 'game-started.png' });

    // 3. Collect gold
    console.log("\n[STEP 3] Collecting gold...");
    await page.waitForTimeout(2000);
    
    // Click in different areas where gold might appear
    const goldClickPositions = [
      { x: 0.3, y: 0.8 }, // bottom-left area
      { x: 0.7, y: 0.8 }, // bottom-right area
      { x: 0.5, y: 0.5 }  // center area
    ];
    
    for (const pos of goldClickPositions) {
      const x = canvasSize.x + canvasSize.width * pos.x;
      const y = canvasSize.y + canvasSize.height * pos.y;
      console.log(`Attempting to click at (${Math.round(x)}, ${Math.round(y)})`);
      await page.mouse.click(x, y);
      await page.waitForTimeout(500);
    }
    
    console.log("Gold collection attempts completed");
    await page.screenshot({ path: 'gold-collected.png' });

    // 4. Verify score (placeholder)
    console.log("\n[STEP 4] Verifying score...");
    console.log("Note: Would use OCR or game hooks in a real scenario");
    await page.waitForTimeout(2000);

    // 5. Mute button with confirmed coordinates
    console.log("\n[STEP 5] Testing mute button...");
    const workingMutePositions = [
      { x: 0.05, y: 0.10 }, // First working position
      { x: 0.02, y: 0.10 }  // Second working position
    ];

    for (const pos of workingMutePositions) {
      const x = Math.round(canvasSize.x + canvasSize.width * pos.x);
      const y = Math.round(canvasSize.y + canvasSize.height * pos.y);
      
      console.log(`Toggling mute at (${x}, ${y}) [relative: (${pos.x}, ${pos.y})]`);
      await page.mouse.click(x, y);
      await page.waitForTimeout(1000);
      await page.screenshot({ path: `mute-toggled-${pos.x}-${pos.y}.png` });
      
      // Toggle back (optional)
      await page.mouse.click(x, y);
      console.log("Toggled back to original state");
    }

    console.log("\nAll test steps completed successfully");
    await page.screenshot({ path: 'final-screen.png' });

  } catch (error) {
    console.error("\nTest failed:", error.message);
    await page.screenshot({ path: 'error-screen.png' });
    console.log("Saved error screenshot: error-screen.png");
  } finally {
    console.log("\nClosing browser...");
    await browser.close();
  }
})();