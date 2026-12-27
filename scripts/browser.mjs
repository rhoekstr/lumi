// Opens a browser that can draw Lumi. A Mac uses its graphics card. Anywhere else, such as GitHub, draws in software.
import { chromium } from 'playwright';

export const openBrowser = () => chromium.launch({
  args: ['--ignore-gpu-blocklist', process.platform === 'darwin' ? '--use-angle=metal' : '--enable-unsafe-swiftshader']
});
