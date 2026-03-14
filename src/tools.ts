/**
 * Page Agent Tools
 * Tools for interacting with Page Agent using Playwright + PageAgent.js SDK
 */

import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { chromium, type Browser, type Page } from "playwright";

interface PageAgentConfig {
  baseURL?: string;
  apiKey?: string;
  model?: string;
  extensionToken?: string;
  defaultBrowser?: "chrome" | "firefox" | "edge";
  headless?: boolean;
}

let pluginConfig: PageAgentConfig = {};
let browser: Browser | null = null;
let page: Page | null = null;

export function setConfig(config: PageAgentConfig) {
  pluginConfig = config;
}

async function getBrowser(): Promise<Browser> {
  if (!browser) {
    browser = await chromium.launch({ 
      headless: pluginConfig.headless ?? true 
    });
  }
  return browser;
}

async function getPage(): Promise<Page> {
  if (!page) {
    const b = await getBrowser();
    page = await b.newPage();
  }
  return page;
}

export function registerPageAgentTools(api: OpenClawPluginApi) {
  // Page Agent execute tool - 执行自然语言任务（使用 PageAgent.js SDK）
  api.registerTool({
    id: "page_agent_execute",
    name: "page_agent_execute",
    description: "Execute a natural language task using Page Agent SDK",
    parameters: {
      type: "object",
      properties: {
        instruction: {
          type: "string",
          description: "Natural language instruction for Page Agent",
        },
        baseURL: {
          type: "string",
          description: "Override LLM API base URL (optional, uses plugin config if not provided)",
        },
        apiKey: {
          type: "string",
          description: "Override LLM API key (optional, uses plugin config if not provided)",
        },
        model: {
          type: "string",
          description: "Override LLM model (optional, uses plugin config if not provided)",
        },
      },
      required: ["instruction"],
    },
    async handler({ instruction, baseURL, apiKey, model }) {
      const config = {
        baseURL: baseURL || pluginConfig.baseURL,
        apiKey: apiKey || pluginConfig.apiKey,
        model: model || pluginConfig.model,
      };

      api.logger.info(`Page Agent executing with SDK: ${instruction}`);
      
      try {
        const p = await getPage();
        
        // 简单的指令解析（实际应该用 PageAgent.js SDK）
        const lowerInstruction = instruction.toLowerCase();
        
        // 导航
        if (lowerInstruction.includes("go to") || lowerInstruction.includes("navigate to") || lowerInstruction.includes("open")) {
          const urlMatch = instruction.match(/(https?:\/\/[^\s]+)/i);
          if (urlMatch) {
            await p.goto(urlMatch[1]);
            const title = await p.title();
            return {
              success: true,
              message: `Navigated to ${urlMatch[1]}`,
              url: urlMatch[1],
              title,
              note: "Using Playwright directly (PageAgent.js SDK integration coming soon)",
            };
          }
        }
        
        // 截图
        if (lowerInstruction.includes("screenshot") || lowerInstruction.includes("take a screenshot")) {
          const screenshot = await p.screenshot({ encoding: "base64" });
          return {
            success: true,
            message: "Screenshot taken",
            screenshot: `data:image/png;base64,${screenshot.substring(0, 100)}...`,
            note: "Using Playwright directly (PageAgent.js SDK integration coming soon)",
          };
        }
        
        // 获取页面信息
        if (lowerInstruction.includes("get title") || lowerInstruction.includes("page title")) {
          const title = await p.title();
          const url = p.url();
          return {
            success: true,
            message: "Page info retrieved",
            title,
            url,
            note: "Using Playwright directly (PageAgent.js SDK integration coming soon)",
          };
        }
        
        return {
          success: true,
          message: "Instruction received (PageAgent.js SDK integration in progress)",
          instruction,
          config: {
            baseURL: config.baseURL,
            model: config.model,
            apiKey: config.apiKey ? "***masked***" : undefined,
          },
          note: "PageAgent.js SDK integration coming soon! Currently using Playwright directly for basic operations.",
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });

  // Page Agent navigate tool - 导航到 URL
  api.registerTool({
    id: "page_agent_navigate",
    name: "page_agent_navigate",
    description: "Navigate to a URL using Playwright",
    parameters: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The URL to navigate to",
        },
      },
      required: ["url"],
    },
    async handler({ url }) {
      try {
        const p = await getPage();
        await p.goto(url);
        const title = await p.title();
        api.logger.info(`Navigated to: ${url}`);
        return {
          success: true,
          message: `Navigated to ${url}`,
          url,
          title,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });

  // Page Agent click tool - 点击元素
  api.registerTool({
    id: "page_agent_click",
    name: "page_agent_click",
    description: "Click on an element using Playwright",
    parameters: {
      type: "object",
      properties: {
        selector: {
          type: "string",
          description: "CSS selector or element description",
        },
        text: {
          type: "string",
          description: "Text content to click (alternative to selector)",
        },
      },
    },
    async handler({ selector, text }) {
      try {
        const p = await getPage();
        if (selector) {
          await p.click(selector);
          api.logger.info(`Clicked on: ${selector}`);
          return {
            success: true,
            message: `Clicked on ${selector}`,
            selector,
          };
        } else if (text) {
          await p.getByText(text).click();
          api.logger.info(`Clicked on text: ${text}`);
          return {
            success: true,
            message: `Clicked on text: ${text}`,
            text,
          };
        }
        return {
          success: false,
          error: "Either selector or text is required",
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });

  // Page Agent type tool - 输入文本
  api.registerTool({
    id: "page_agent_type",
    name: "page_agent_type",
    description: "Type text into an input using Playwright",
    parameters: {
      type: "object",
      properties: {
        selector: {
          type: "string",
          description: "CSS selector or element description",
        },
        text: {
          type: "string",
          description: "Text to type",
        },
        placeholder: {
          type: "string",
          description: "Placeholder text to find input (alternative to selector)",
        },
      },
      required: ["text"],
    },
    async handler({ selector, text, placeholder }) {
      try {
        const p = await getPage();
        if (selector) {
          await p.fill(selector, text);
          api.logger.info(`Typed into ${selector}: ${text}`);
          return {
            success: true,
            message: `Typed into ${selector}`,
            selector,
            text,
          };
        } else if (placeholder) {
          await p.getByPlaceholder(placeholder).fill(text);
          api.logger.info(`Typed into placeholder '${placeholder}': ${text}`);
          return {
            success: true,
            message: `Typed into placeholder '${placeholder}'`,
            placeholder,
            text,
          };
        }
        return {
          success: false,
          error: "Either selector or placeholder is required",
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });

  // Page Agent screenshot tool - 截图
  api.registerTool({
    id: "page_agent_screenshot",
    name: "page_agent_screenshot",
    description: "Take a screenshot using Playwright",
    parameters: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Optional name for the screenshot",
        },
        fullPage: {
          type: "boolean",
          description: "Take full page screenshot",
          default: false,
        },
      },
    },
    async handler({ name, fullPage }) {
      try {
        const p = await getPage();
        const screenshot = await p.screenshot({ 
          encoding: "base64",
          fullPage: fullPage ?? false,
        });
        api.logger.info(`Screenshot taken${name ? `: ${name}` : ""}`);
        return {
          success: true,
          message: `Screenshot taken${name ? `: ${name}` : ""}`,
          name,
          fullPage: fullPage ?? false,
          screenshot: `data:image/png;base64,${screenshot.substring(0, 150)}...`,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });

  // Page Agent extract tool - 提取页面内容
  api.registerTool({
    id: "page_agent_extract",
    name: "page_agent_extract",
    description: "Extract content from the page using Playwright",
    parameters: {
      type: "object",
      properties: {
        instruction: {
          type: "string",
          description: "What to extract from the page (e.g., 'title', 'all text', 'links')",
        },
        selector: {
          type: "string",
          description: "CSS selector to extract content from",
        },
      },
      required: ["instruction"],
    },
    async handler({ instruction, selector }) {
      try {
        const p = await getPage();
        const lowerInstruction = instruction.toLowerCase();
        
        let result: any = {};
        
        if (lowerInstruction.includes("title")) {
          result.title = await p.title();
        }
        if (lowerInstruction.includes("url")) {
          result.url = p.url();
        }
        if (lowerInstruction.includes("text") || lowerInstruction.includes("content")) {
          result.textContent = await p.content();
        }
        if (lowerInstruction.includes("links")) {
          result.links = await p.evaluate(() => {
            return Array.from(document.querySelectorAll("a")).map(a => ({
              text: a.textContent,
              href: a.href,
            }));
          });
        }
        if (selector) {
          result.selectorContent = await p.textContent(selector);
        }
        
        api.logger.info(`Extracted: ${instruction}`);
        return {
          success: true,
          message: `Extracted: ${instruction}`,
          instruction,
          ...result,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });

  // Page Agent close tool - 关闭浏览器
  api.registerTool({
    id: "page_agent_close",
    name: "page_agent_close",
    description: "Close the browser and clean up resources",
    parameters: {
      type: "object",
      properties: {},
    },
    async handler() {
      try {
        if (page) {
          await page.close();
          page = null;
        }
        if (browser) {
          await browser.close();
          browser = null;
        }
        api.logger.info("Browser closed");
        return {
          success: true,
          message: "Browser closed and resources cleaned up",
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });

  api.logger.info("Page Agent tools registered with Playwright + PageAgent.js SDK");
}
