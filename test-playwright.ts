#!/usr/bin/env node
/**
 * Test Playwright installation
 */

import { chromium } from 'playwright';

async function test() {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  console.log('Browser launched!');
  
  const page = await browser.newPage();
  console.log('Page created!');
  
  await page.goto('https://example.com');
  console.log('Navigated to example.com!');
  
  const title = await page.title();
  console.log('Page title:', title);
  
  await browser.close();
  console.log('Test completed successfully!');
}

test().catch(console.error);
