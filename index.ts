/**
 * Page Agent Plugin
 * Integration with Page Agent Chrome Extension - The GUI Agent Living in Your Webpage
 */

import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { registerPageAgentTools, setConfig } from "./src/tools.js";

interface PluginConfig {
  baseURL?: string;
  apiKey?: string;
  model?: string;
  extensionToken?: string;
  defaultBrowser?: "chrome" | "firefox" | "edge";
}

const plugin = {
  id: "page-agent",
  name: "Page Agent",
  description: "Integration with Page Agent Chrome Extension - The GUI Agent Living in Your Webpage",
  register(api: OpenClawPluginApi, config?: PluginConfig) {
    api.logger.info("Page Agent plugin loaded");
    
    // Set config for tools
    if (config) {
      setConfig(config);
    }
    
    // Register tools
    registerPageAgentTools(api);
    
    api.logger.info("Page Agent plugin registration complete");
  },
};

export default plugin;
