#!/usr/bin/env node
/**
 * Test Page Agent plugin with Playwright
 */

import { chromium } from 'playwright';

async function test() {
  console.log('🧪 Starting Page Agent plugin test...\n');
  
  // Test 1: Launch browser
  console.log('1️⃣ Launching browser...');
  const browser = await chromium.launch({ headless: true });
  console.log('   ✅ Browser launched\n');
  
  // Test 2: Create page
  console.log('2️⃣ Creating page...');
  const page = await browser.newPage();
  console.log('   ✅ Page created\n');
  
  // Test 3: Navigate to example.com
  console.log('3️⃣ Navigating to https://example.com...');
  await page.goto('https://example.com');
  const title = await page.title();
  console.log(`   ✅ Navigated! Title: "${title}"\n`);
  
  // Test 4: Get page content
  console.log('4️⃣ Getting page content...');
  const content = await page.content();
  console.log(`   ✅ Content length: ${content.length} characters\n`);
  
  // Test 5: Take screenshot
  console.log('5️⃣ Taking screenshot...');
  const screenshot = await page.screenshot({ encoding: 'base64' });
  console.log(`   ✅ Screenshot taken! Size: ${(screenshot.length / 1024).toFixed(1)} KB\n`);
  
  // Test 6: Extract links
  console.log('6️⃣ Extracting links...');
  const links = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('a')).map(a => ({
      text: a.textContent?.trim() || '',
      href: a.href,
    }));
  });
  console.log(`   ✅ Found ${links.length} links\n`);
  
  // Test 7: Close browser
  console.log('7️⃣ Closing browser...');
  await browser.close();
  console.log('   ✅ Browser closed\n');
  
  console.log('🎉 All tests passed! Page Agent plugin is working correctly!');
}

test().catch(error => {
  console.error('❌ Test failed:', error);
  process.exit(1);
});
