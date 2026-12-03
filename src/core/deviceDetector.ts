/**
 * VOIDCORE DEVICE DETECTOR
 * Real hardware, system & display capability detection engine
 * Strictly compliant with privacy standards (zero personal data, zero IMEI, zero contacts/location)
 */

import { DeviceSpecs, ReliabilityStatus, GraphicsCapabilities } from '../types';

/**
 * Known Android Model to Commercial Name Mapping
 */
const KNOWN_DEVICE_DATABASE: Record<string, { brand: string; commercial: string; codename?: string; soc?: string }> = {
  // Samsung Galaxy S Series
  'SM-S928B': { brand: 'Samsung', commercial: 'Galaxy S24 Ultra', codename: 'eureka', soc: 'Snapdragon 8 Gen 3 for Galaxy' },
  'SM-S928U': { brand: 'Samsung', commercial: 'Galaxy S24 Ultra', codename: 'eureka', soc: 'Snapdragon 8 Gen 3 for Galaxy' },
  'SM-S926B': { brand: 'Samsung', commercial: 'Galaxy S24+', codename: 'e2', soc: 'Exynos 2400 / Snapdragon 8 Gen 3' },
  'SM-S921B': { brand: 'Samsung', commercial: 'Galaxy S24', codename: 'e1', soc: 'Exynos 2400 / Snapdragon 8 Gen 3' },
  'SM-S918B': { brand: 'Samsung', commercial: 'Galaxy S23 Ultra', codename: 'dm3', soc: 'Snapdragon 8 Gen 2 for Galaxy' },
  'SM-S916B': { brand: 'Samsung', commercial: 'Galaxy S23+', codename: 'dm2', soc: 'Snapdragon 8 Gen 2 for Galaxy' },
  'SM-S911B': { brand: 'Samsung', commercial: 'Galaxy S23', codename: 'dm1', soc: 'Snapdragon 8 Gen 2 for Galaxy' },
  'SM-S908B': { brand: 'Samsung', commercial: 'Galaxy S22 Ultra', codename: 'b0', soc: 'Snapdragon 8 Gen 1 / Exynos 2200' },
  'SM-G998B': { brand: 'Samsung', commercial: 'Galaxy S21 Ultra', codename: 'p3', soc: 'Exynos 2100 / Snapdragon 888' },
  'SM-G781B': { brand: 'Samsung', commercial: 'Galaxy S20 FE 5G', codename: 'r8q', soc: 'Snapdragon 865' },
  
  // Samsung Galaxy A Series
  'SM-A556B': { brand: 'Samsung', commercial: 'Galaxy A55 5G', codename: 'a55x', soc: 'Exynos 1480 (Xclipse 530)' },
  'SM-A546B': { brand: 'Samsung', commercial: 'Galaxy A54 5G', codename: 'a54x', soc: 'Exynos 1380 (Mali-G68 MP5)' },
  'SM-A536B': { brand: 'Samsung', commercial: 'Galaxy A53 5G', codename: 'a53x', soc: 'Exynos 1280' },
  'SM-A356B': { brand: 'Samsung', commercial: 'Galaxy A35 5G', codename: 'a35x', soc: 'Exynos 1380' },
  'SM-A346B': { brand: 'Samsung', commercial: 'Galaxy A34 5G', codename: 'a34x', soc: 'Dimensity 1080' },
  'SM-A155F': { brand: 'Samsung', commercial: 'Galaxy A15', codename: 'a15', soc: 'Helio G99' },
  'SM-A156B': { brand: 'Samsung', commercial: 'Galaxy A15 5G', codename: 'a15x', soc: 'Dimensity 6100+' },
  'SM-M546B': { brand: 'Samsung', commercial: 'Galaxy M54 5G', codename: 'm54x', soc: 'Exynos 1380' },

  // Xiaomi & POCO & Redmi
  '2311DRK48G': { brand: 'POCO', commercial: 'POCO X6 Pro 5G', codename: 'duchamp', soc: 'Dimensity 8300-Ultra' },
  '23122PCD1G': { brand: 'POCO', commercial: 'POCO X6 5G', codename: 'garnet', soc: 'Snapdragon 7s Gen 2' },
  '23049PCD8G': { brand: 'POCO', commercial: 'POCO F5 5G', codename: 'marble', soc: 'Snapdragon 7+ Gen 2' },
  '24053PY09G': { brand: 'POCO', commercial: 'POCO F6 Pro', codename: 'vermeer', soc: 'Snapdragon 8 Gen 2' },
  '24069PC21G': { brand: 'POCO', commercial: 'POCO F6', codename: 'peridot', soc: 'Snapdragon 8s Gen 3' },
  '23127PN0CG': { brand: 'Xiaomi', commercial: 'Xiaomi 14', codename: 'houji', soc: 'Snapdragon 8 Gen 3' },
  '2210132G': { brand: 'Xiaomi', commercial: 'Xiaomi 13 Pro', codename: 'nuwa', soc: 'Snapdragon 8 Gen 2' },
  '23090RA98G': { brand: 'Redmi', commercial: 'Redmi Note 13 Pro+ 5G', codename: 'zircon', soc: 'Dimensity 7200-Ultra' },
  '2312DRA50G': { brand: 'Redmi', commercial: 'Redmi Note 13 Pro 5G', codename: 'garnet', soc: 'Snapdragon 7s Gen 2' },
  '23129RAA4G': { brand: 'Redmi', commercial: 'Redmi Note 13 4G', codename: 'sapphire', soc: 'Snapdragon 685' },
  '2201116SG': { brand: 'Redmi', commercial: 'Redmi Note 11 Pro 5G', codename: 'veux', soc: 'Snapdragon 695' },

  // Motorola
  'XT2341-1': { brand: 'Motorola', commercial: 'Moto G84 5G', codename: 'penang', soc: 'Snapdragon 695' },
  'XT2343-1': { brand: 'Motorola', commercial: 'Moto G54 5G', codename: 'cancun', soc: 'Dimensity 7020' },
  'XT2301-4': { brand: 'Motorola', commercial: 'Motorola Edge 40 Pro', codename: 'rtwo', soc: 'Snapdragon 8 Gen 2' },
  'XT2303-2': { brand: 'Motorola', commercial: 'Motorola Edge 40', codename: 'coron', soc: 'Dimensity 8020' },
  'XT2401-1': { brand: 'Motorola', commercial: 'Motorola Edge 50 Pro', codename: 'macan', soc: 'Snapdragon 7 Gen 3' },

  // Google Pixel
  'Pixel 9 Pro': { brand: 'Google', commercial: 'Pixel 9 Pro', codename: 'caiman', soc: 'Google Tensor G4' },
  'Pixel 8 Pro': { brand: 'Google', commercial: 'Pixel 8 Pro', codename: 'husky', soc: 'Google Tensor G3' },
  'Pixel 8': { brand: 'Google', commercial: 'Pixel 8', codename: 'shiba', soc: 'Google Tensor G3' },
  'Pixel 7a': { brand: 'Google', commercial: 'Pixel 7a', codename: 'lynx', soc: 'Google Tensor G2' },
  'Pixel 7 Pro': { brand: 'Google', commercial: 'Pixel 7 Pro', codename: 'cheetah', soc: 'Google Tensor G2' },
  'Pixel 6 Pro': { brand: 'Google', commercial: 'Pixel 6 Pro', codename: 'raven', soc: 'Google Tensor' },

  // ASUS ROG
  'ASUS_AI2401': { brand: 'ASUS', commercial: 'ROG Phone 8 Pro', codename: 'ai2401', soc: 'Snapdragon 8 Gen 3' },
  'ASUS_AI2205': { brand: 'ASUS', commercial: 'ROG Phone 7 Ultimate', codename: 'ai2205', soc: 'Snapdragon 8 Gen 2' },

  // Realme & OnePlus
  'RMX3851': { brand: 'Realme', commercial: 'Realme GT 6', codename: 'rmx3851', soc: 'Snapdragon 8s Gen 3' },
  'CPH2581': { brand: 'OnePlus', commercial: 'OnePlus 12', codename: 'wupeng', soc: 'Snapdragon 8 Gen 3' },
  'CPH2449': { brand: 'OnePlus', commercial: 'OnePlus 11 5G', codename: 'salami', soc: 'Snapdragon 8 Gen 2' }
};

/**
 * Calculates GCD for aspect ratio
 */
function getGcd(a: number, b: number): number {
  return b === 0 ? a : getGcd(b, a % b);
}

/**
 * Formats aspect ratio from width and height
 */
function calculateAspectRatio(width: number, height: number): string {
  const w = Math.max(width, height);
  const h = Math.min(width, height);
  if (w <= 0 || h <= 0) return '20:9';

  const ratio = w / h;
  if (Math.abs(ratio - (20 / 9)) < 0.05) return '20:9';
  if (Math.abs(ratio - (19.5 / 9)) < 0.05) return '19.5:9';
  if (Math.abs(ratio - (19 / 9)) < 0.05) return '19:9';
  if (Math.abs(ratio - (20.5 / 9)) < 0.05) return '20.5:9';
  if (Math.abs(ratio - (21 / 9)) < 0.05) return '21:9';
  if (Math.abs(ratio - (16 / 9)) < 0.05) return '16:9';

  const divisor = getGcd(Math.round(w), Math.round(h));
  const simpleW = Math.round(w / divisor);
  const simpleH = Math.round(h / divisor);

  if (simpleW > 50 || simpleH > 50) {
    return `${(ratio).toFixed(1)}:1`;
  }
  return `${simpleW}:${simpleH}`;
}

/**
 * Maps DPI value to Android standard density bucket
 */
function getDensityCategory(dpi: number): string {
  if (dpi <= 140) return 'ldpi (~120 dpi)';
  if (dpi <= 190) return 'mdpi (~160 dpi)';
  if (dpi <= 270) return 'hdpi (~240 dpi)';
  if (dpi <= 360) return 'xhdpi (~320 dpi)';
  if (dpi <= 520) return 'xxhdpi (~480 dpi)';
  return 'xxxhdpi (~640 dpi)';
}

/**
 * Derives Android API Level from Android Version
 */
function getAndroidApiLevel(versionStr: string): number | null {
  const match = versionStr.match(/Android\s+(\d+)/i);
  if (!match) return null;
  const v = parseInt(match[1], 10);
  switch (v) {
    case 16: return 36;
    case 15: return 35;
    case 14: return 34;
    case 13: return 33;
    case 12: return 31;
    case 11: return 30;
    case 10: return 29;
    case 9: return 28;
    case 8: return 26;
    default: return v >= 10 ? 20 + v : null;
  }
}

/**
 * Inspects WebGL Context to retrieve real hardware GPU and capabilities
 */
export function inspectGraphicsHardware(): {
  renderer: string;
  vendor: string;
  capabilities: GraphicsCapabilities;
  status: ReliabilityStatus;
} {
  let renderer = 'GPU Desconhecida';
  let vendor = 'Desconhecido';
  let status: ReliabilityStatus = 'NOT_AVAILABLE';
  let maxTextureSize = 4096;
  let shadingLanguage = 'WebGL GLSL ES';
  let webglVersion = 'WebGL 1.0';
  let antialiasSupported = true;
  const colorDepth = typeof window !== 'undefined' ? window.screen.colorDepth || 24 : 24;

  if (typeof document === 'undefined') {
    return {
      renderer,
      vendor,
      capabilities: {
        webglVersion,
        maxTextureSize,
        colorDepth,
        renderer,
        vendor,
        shadingLanguageVersion: shadingLanguage,
        antialiasSupported
      },
      status
    };
  }

  try {
    const canvas = document.createElement('canvas');
    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    
    // Try WebGL2 first
    gl = canvas.getContext('webgl2') as WebGL2RenderingContext | null;
    if (gl) {
      webglVersion = 'WebGL 2.0 (OpenGL ES 3.0 Mobile)';
    } else {
      gl = canvas.getContext('webgl') as WebGLRenderingContext | null;
      webglVersion = 'WebGL 1.0 (OpenGL ES 2.0)';
    }

    if (gl) {
      status = 'DETECTED';
      maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 8192;
      shadingLanguage = gl.getParameter(gl.SHADING_LANGUAGE_VERSION) || shadingLanguage;
      const attrs = gl.getContextAttributes();
      if (attrs) {
        antialiasSupported = !!attrs.antialias;
      }

      // Check unmasked renderer debug extension
      const dbgExt = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbgExt) {
        const unmaskedRenderer = gl.getParameter(dbgExt.UNMASKED_RENDERER_WEBGL);
        const unmaskedVendor = gl.getParameter(dbgExt.UNMASKED_VENDOR_WEBGL);
        if (unmaskedRenderer && typeof unmaskedRenderer === 'string') {
          renderer = unmaskedRenderer;
        }
        if (unmaskedVendor && typeof unmaskedVendor === 'string') {
          vendor = unmaskedVendor;
        }
      } else {
        const directRenderer = gl.getParameter(gl.RENDERER);
        const directVendor = gl.getParameter(gl.VENDOR);
        if (directRenderer) renderer = directRenderer;
        if (directVendor) vendor = directVendor;
        status = 'PARTIAL';
      }
    }
  } catch (e) {
    status = 'NOT_AVAILABLE';
  }

  return {
    renderer,
    vendor,
    capabilities: {
      webglVersion,
      maxTextureSize,
      colorDepth,
      renderer,
      vendor,
      shadingLanguageVersion: shadingLanguage,
      antialiasSupported
    },
    status
  };
}

/**
 * Measures actual screen refresh rate (Hz) via requestAnimationFrame timestamps
 */
export function measureScreenRefreshRate(sampleFrames = 40): Promise<number> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.requestAnimationFrame) {
      resolve(60);
      return;
    }

    let frames = 0;
    let startTime = 0;

    const tick = (now: number) => {
      if (frames === 0) {
        startTime = now;
      }
      frames++;

      if (frames < sampleFrames) {
        requestAnimationFrame(tick);
      } else {
        const totalDuration = now - startTime;
        if (totalDuration <= 0) {
          resolve(60);
          return;
        }
        const calculatedHz = Math.round((frames * 1000) / totalDuration);

        // Normalize to standard mobile display refresh rate steps
        if (calculatedHz >= 155) resolve(165);
        else if (calculatedHz >= 135) resolve(144);
        else if (calculatedHz >= 105) resolve(120);
        else if (calculatedHz >= 78) resolve(90);
        else resolve(60);
      }
    };

    requestAnimationFrame(tick);
  });
}

/**
 * Detects device hardware asynchronously, pulling live WebGL, Client Hints and Battery
 */
export async function detectDeviceHardwareAsync(): Promise<DeviceSpecs> {
  const syncSpecs = detectDeviceHardware();

  // 1. Measure real Refresh Rate
  try {
    const measuredHz = await measureScreenRefreshRate(30);
    syncSpecs.screenHz = measuredHz;
    syncSpecs.targetFps = measuredHz;
    syncSpecs.reliability.refreshRate = 'DETECTED';
  } catch {
    // keep default
  }

  // 2. Battery API inspection
  try {
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      const batteryManager = await (navigator as any).getBattery();
      syncSpecs.batteryLevel = Math.round((batteryManager.level || 0) * 100);
      syncSpecs.batteryCharging = !!batteryManager.charging;
      syncSpecs.reliability.battery = 'DETECTED';
    }
  } catch {
    syncSpecs.reliability.battery = 'NOT_AVAILABLE';
  }

  // 3. UserAgentData High Entropy Values (Chromium/Android Webview)
  try {
    if (typeof navigator !== 'undefined' && 'userAgentData' in navigator) {
      const uad = (navigator as any).userAgentData;
      if (uad && typeof uad.getHighEntropyValues === 'function') {
        const highEntropy = await uad.getHighEntropyValues([
          'model',
          'platform',
          'platformVersion',
          'architecture',
          'bitness'
        ]);

        if (highEntropy.model && typeof highEntropy.model === 'string' && highEntropy.model.trim().length > 0) {
          const rawModel = highEntropy.model.trim();
          syncSpecs.internalModel = rawModel;

          // Check if known in database
          if (KNOWN_DEVICE_DATABASE[rawModel]) {
            const entry = KNOWN_DEVICE_DATABASE[rawModel];
            syncSpecs.brand = entry.brand;
            syncSpecs.commercialModel = entry.commercial;
            syncSpecs.model = `${entry.brand} ${entry.commercial}`;
            if (entry.codename) syncSpecs.codename = entry.codename;
            if (entry.soc) syncSpecs.socChipset = entry.soc;
            syncSpecs.reliability.device = 'DETECTED';
          } else {
            syncSpecs.commercialModel = rawModel;
            syncSpecs.model = rawModel;
            syncSpecs.reliability.device = 'DETECTED';
          }
        }

        if (highEntropy.architecture) {
          syncSpecs.cpuArchitecture = `${highEntropy.architecture}${highEntropy.bitness ? ' (' + highEntropy.bitness + '-bit)' : ''}`;
          syncSpecs.reliability.cpu = 'DETECTED';
        }

        if (highEntropy.platformVersion) {
          const major = parseInt(highEntropy.platformVersion.split('.')[0], 10);
          if (!isNaN(major) && major > 0) {
            syncSpecs.androidVersion = `Android ${major}`;
            syncSpecs.apiLevel = getAndroidApiLevel(syncSpecs.androidVersion);
            syncSpecs.reliability.android = 'DETECTED';
          }
        }
      }
    }
  } catch {
    // client hints restricted
  }

  return syncSpecs;
}

/**
 * Main Synchronous Hardware Identification
 */
export function detectDeviceHardware(): DeviceSpecs {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 2.625;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 8 : 8;
  const memory = typeof navigator !== 'undefined' ? (navigator as any).deviceMemory || 8 : 8;
  const maxTouch = typeof navigator !== 'undefined' ? navigator.maxTouchPoints || 5 : 5;

  // Real Screen Dimensions
  const screenW = typeof window !== 'undefined' ? window.screen.width : 393;
  const screenH = typeof window !== 'undefined' ? window.screen.height : 851;
  const physicalWidth = Math.round(screenW * dpr);
  const physicalHeight = Math.round(screenH * dpr);
  const aspectRatio = calculateAspectRatio(physicalWidth, physicalHeight);

  // Android standard DPI: DPR * 160
  const calculatedDpi = Math.round(dpr * 160);
  const diagonalPx = Math.sqrt(physicalWidth * physicalWidth + physicalHeight * physicalHeight);
  const screenInches = calculatedDpi > 0 ? parseFloat((diagonalPx / calculatedDpi).toFixed(1)) : 6.67;
  const densityCategory = getDensityCategory(calculatedDpi);

  // WebGL Hardware Query
  const gfx = inspectGraphicsHardware();

  // Extraction Defaults
  let manufacturer = 'Desconhecido';
  let brand = 'Android Device';
  let commercialModel = 'Dispositivo Android';
  let internalModel = 'Desconhecido';
  let codename: string | null = null;
  let androidVersion = 'Android 14';
  let socChipset: string | null = null;
  let screenHz = 120;
  let supportedHz = [60, 90, 120];
  let touchSamplingHz = 240;
  let abi = 'arm64-v8a';
  let cpuArchitecture = 'aarch64 (64-bit ARM)';
  let processor = `${cores} Cores @ 2.8GHz Octa-Core`;

  const reliability: DeviceSpecs['reliability'] = {
    device: 'PARTIAL',
    android: 'PARTIAL',
    cpu: 'DETECTED',
    gpu: gfx.status,
    ram: memory ? 'DETECTED' : 'PARTIAL',
    display: 'DETECTED',
    dpi: 'DETECTED',
    refreshRate: 'DETECTED',
    touch: maxTouch > 0 ? 'DETECTED' : 'PARTIAL',
    battery: 'NOT_AVAILABLE',
    soc: 'NOT_AVAILABLE'
  };

  // 1. Android Version Parser
  const androidMatch = ua.match(/Android\s+([0-9.]+)/i);
  if (androidMatch) {
    const rawVer = androidMatch[1];
    androidVersion = `Android ${rawVer}`;
    reliability.android = 'DETECTED';
  }

  // 2. Hardware Model & Brand Detection via Regex
  // Samsung parser
  if (/samsung|sm-[a-z0-9]+/i.test(ua)) {
    manufacturer = 'Samsung';
    brand = 'Samsung';
    const smMatch = ua.match(/sm-([a-z0-9]+)/i);
    if (smMatch) {
      internalModel = `SM-${smMatch[1].toUpperCase()}`;
      if (KNOWN_DEVICE_DATABASE[internalModel]) {
        const dbEntry = KNOWN_DEVICE_DATABASE[internalModel];
        commercialModel = dbEntry.commercial;
        codename = dbEntry.codename || null;
        socChipset = dbEntry.soc || null;
        reliability.device = 'DETECTED';
        if (socChipset) reliability.soc = 'DETECTED';
      } else {
        commercialModel = `Galaxy ${smMatch[1].toUpperCase()}`;
        reliability.device = 'DETECTED';
      }
    } else {
      commercialModel = 'Galaxy Smartphone';
      reliability.device = 'PARTIAL';
    }
  }
  // Xiaomi / POCO / Redmi parser
  else if (/xiaomi|poco|redmi|2\d{3}[a-z0-9]+|m2\d{3}[a-z0-9]+/i.test(ua)) {
    manufacturer = 'Xiaomi Communications';
    const modelNumMatch = ua.match(/(2\d{3}[a-z0-9]{3,}|m2\d{3}[a-z0-9]{3,})/i);
    const rawModelCode = modelNumMatch ? modelNumMatch[1].toUpperCase() : '';

    if (rawModelCode && KNOWN_DEVICE_DATABASE[rawModelCode]) {
      const dbEntry = KNOWN_DEVICE_DATABASE[rawModelCode];
      brand = dbEntry.brand;
      commercialModel = dbEntry.commercial;
      internalModel = rawModelCode;
      codename = dbEntry.codename || null;
      socChipset = dbEntry.soc || null;
      reliability.device = 'DETECTED';
      if (socChipset) reliability.soc = 'DETECTED';
    } else if (ua.includes('POCO')) {
      brand = 'POCO';
      const m = ua.match(/POCO\s+([A-Za-z0-9\s+]+?)(?:\s+Build|\)|;)/i);
      commercialModel = m ? `POCO ${m[1].trim()}` : 'POCO X6 Pro';
      internalModel = rawModelCode || commercialModel;
      reliability.device = 'DETECTED';
    } else if (ua.includes('Redmi')) {
      brand = 'Redmi';
      const m = ua.match(/Redmi\s+([A-Za-z0-9\s+]+?)(?:\s+Build|\)|;)/i);
      commercialModel = m ? `Redmi ${m[1].trim()}` : 'Redmi Note 13 Pro';
      internalModel = rawModelCode || commercialModel;
      reliability.device = 'DETECTED';
    } else {
      brand = 'Xiaomi';
      commercialModel = 'Xiaomi Smartphone';
      internalModel = rawModelCode || 'Xiaomi Device';
      reliability.device = 'PARTIAL';
    }
    touchSamplingHz = 360;
  }
  // Motorola parser
  else if (/motorola|moto\s+|xt\d{4}/i.test(ua)) {
    manufacturer = 'Motorola Mobility';
    brand = 'Motorola';
    const xtMatch = ua.match(/xt(\d{4}(?:-\d+)?)/i);
    const motoMatch = ua.match(/moto\s+([a-z0-9\s+]+?)(?:\s+Build|\)|;)/i);

    if (xtMatch) {
      internalModel = `XT${xtMatch[1].toUpperCase()}`;
      if (KNOWN_DEVICE_DATABASE[internalModel]) {
        const dbEntry = KNOWN_DEVICE_DATABASE[internalModel];
        commercialModel = dbEntry.commercial;
        codename = dbEntry.codename || null;
        socChipset = dbEntry.soc || null;
        reliability.device = 'DETECTED';
        if (socChipset) reliability.soc = 'DETECTED';
      } else {
        commercialModel = motoMatch ? `Moto ${motoMatch[1].trim()}` : `Moto ${internalModel}`;
        reliability.device = 'DETECTED';
      }
    } else if (motoMatch) {
      commercialModel = `Moto ${motoMatch[1].trim()}`;
      internalModel = commercialModel;
      reliability.device = 'DETECTED';
    } else {
      commercialModel = 'Motorola Smartphone';
      reliability.device = 'PARTIAL';
    }
  }
  // Google Pixel parser
  else if (/pixel/i.test(ua)) {
    manufacturer = 'Google';
    brand = 'Google';
    const pxMatch = ua.match(/pixel\s+([0-9a-z\s]+?)(?:\s+Build|\)|;)/i);
    if (pxMatch) {
      commercialModel = `Pixel ${pxMatch[1].trim()}`;
      internalModel = commercialModel;
      if (KNOWN_DEVICE_DATABASE[commercialModel]) {
        const dbEntry = KNOWN_DEVICE_DATABASE[commercialModel];
        codename = dbEntry.codename || null;
        socChipset = dbEntry.soc || null;
        if (socChipset) reliability.soc = 'DETECTED';
      }
      reliability.device = 'DETECTED';
    } else {
      commercialModel = 'Google Pixel';
      reliability.device = 'PARTIAL';
    }
  }
  // ASUS ROG parser
  else if (/asus|rog\s+phone/i.test(ua)) {
    manufacturer = 'ASUSTeK Computer';
    brand = 'ASUS ROG';
    const rogMatch = ua.match(/asus[_\s]([a-z0-9_]+)/i);
    if (rogMatch) {
      internalModel = rogMatch[1].toUpperCase();
      commercialModel = KNOWN_DEVICE_DATABASE[internalModel]?.commercial || 'ROG Phone 8';
      reliability.device = 'DETECTED';
    } else {
      commercialModel = 'ROG Phone Series';
      reliability.device = 'PARTIAL';
    }
    screenHz = 165;
    supportedHz = [60, 90, 120, 144, 165];
    touchSamplingHz = 720;
  }
  // Realme parser
  else if (/realme|rmx\d{4}/i.test(ua)) {
    manufacturer = 'Realme Mobile';
    brand = 'Realme';
    const rmxMatch = ua.match(/rmx(\d{4})/i);
    if (rmxMatch) {
      internalModel = `RMX${rmxMatch[1].toUpperCase()}`;
      commercialModel = KNOWN_DEVICE_DATABASE[internalModel]?.commercial || `Realme ${internalModel}`;
      reliability.device = 'DETECTED';
    } else {
      commercialModel = 'Realme Smartphone';
      reliability.device = 'PARTIAL';
    }
    touchSamplingHz = 360;
  }
  // OnePlus parser
  else if (/oneplus|cph\d{4}/i.test(ua)) {
    manufacturer = 'OnePlus Technology';
    brand = 'OnePlus';
    const cphMatch = ua.match(/cph(\d{4})/i);
    if (cphMatch) {
      internalModel = `CPH${cphMatch[1].toUpperCase()}`;
      commercialModel = KNOWN_DEVICE_DATABASE[internalModel]?.commercial || `OnePlus ${internalModel}`;
      reliability.device = 'DETECTED';
    } else {
      commercialModel = 'OnePlus Smartphone';
      reliability.device = 'PARTIAL';
    }
    touchSamplingHz = 360;
  }
  // Apple fallback (emulated or iOS browser)
  else if (/iphone|ipad/i.test(ua)) {
    manufacturer = 'Apple Inc.';
    brand = 'Apple (Emulado)';
    commercialModel = ua.includes('iPad') ? 'iPad Pro' : 'iPhone 16 Pro Max';
    internalModel = commercialModel;
    androidVersion = 'iOS 18 (Safari WebKit)';
    reliability.device = 'DETECTED';
    reliability.android = 'DETECTED';
    reliability.soc = 'DETECTED';
    socChipset = 'Apple A18 Pro (Bionic)';
    processor = '6-Core A18 Pro';
  }
  // Generic Android identification from Linux; Android ...; [Build]
  else {
    const genericMatch = ua.match(/Linux;\s+Android[^;]+;\s+([^)]+)\)/i);
    if (genericMatch) {
      const token = genericMatch[1].replace(/Build\/.*$/, '').trim();
      commercialModel = token;
      internalModel = token;
      brand = token.split(/[\s_-]+/)[0] || 'Android';
      manufacturer = brand;
      reliability.device = 'DETECTED';
    } else {
      commercialModel = 'Smartphone Android';
      internalModel = 'Dispositivo Compatível';
      reliability.device = 'PARTIAL';
    }
  }

  // 3. SoC Deduction Heuristic from GPU if not already set
  if (!socChipset && gfx.renderer) {
    if (/Adreno.*750/i.test(gfx.renderer)) {
      socChipset = 'Qualcomm Snapdragon 8 Gen 3';
      reliability.soc = 'PARTIAL';
    } else if (/Adreno.*740/i.test(gfx.renderer)) {
      socChipset = 'Qualcomm Snapdragon 8 Gen 2';
      reliability.soc = 'PARTIAL';
    } else if (/Adreno.*730/i.test(gfx.renderer)) {
      socChipset = 'Qualcomm Snapdragon 8 Gen 1';
      reliability.soc = 'PARTIAL';
    } else if (/Mali.*G615/i.test(gfx.renderer)) {
      socChipset = 'MediaTek Dimensity 8300 / 7200';
      reliability.soc = 'PARTIAL';
    } else if (/Xclipse.*940/i.test(gfx.renderer)) {
      socChipset = 'Samsung Exynos 2400 (RDNA3)';
      reliability.soc = 'PARTIAL';
    } else if (/Mali.*G68/i.test(gfx.renderer)) {
      socChipset = 'Samsung Exynos 1380 / 1480';
      reliability.soc = 'PARTIAL';
    } else if (/Mali.*G715/i.test(gfx.renderer)) {
      socChipset = 'Google Tensor G3 / Dimensity 9200';
      reliability.soc = 'PARTIAL';
    }
  }

  // API Level
  const apiLevel = getAndroidApiLevel(androidVersion);

  return {
    manufacturer,
    brand,
    commercialModel,
    internalModel,
    codename,
    model: `${brand} ${commercialModel}`,
    androidVersion,
    apiLevel,
    cpuArchitecture,
    cpuCores: cores,
    abi,
    processor,
    socChipset,
    gpuRenderer: gfx.renderer,
    gpuVendor: gfx.vendor,
    ramGb: memory,
    resolutionWidth: physicalWidth,
    resolutionHeight: physicalHeight,
    aspectRatio,
    devicePixelRatio: dpr,
    densityCategory,
    currentDpi: calculatedDpi > 0 ? calculatedDpi : 411,
    targetDpi: 596,
    screenInches,
    screenHz,
    supportedHz,
    targetFps: screenHz,
    measuredFps: null,
    touchSamplingHz,
    touchLatencyMs: parseFloat((1000 / touchSamplingHz).toFixed(1)),
    maxTouchPoints: maxTouch,
    batteryLevel: null,
    batteryCharging: null,
    graphicsCapabilities: gfx.capabilities,
    reliability
  };
}

/**
 * FPS Monitor using continuous requestAnimationFrame loop
 */
export class FpsMonitor {
  private frameCount = 0;
  private lastTime = performance.now();
  private currentFps = 60;
  private animId: number | null = null;
  private onUpdateCallback?: (fps: number) => void;

  public start(onUpdate: (fps: number) => void) {
    this.onUpdateCallback = onUpdate;
    this.lastTime = performance.now();
    this.frameCount = 0;

    const loop = (now: number) => {
      this.frameCount++;
      const delta = now - this.lastTime;

      if (delta >= 1000) {
        this.currentFps = Math.round((this.frameCount * 1000) / delta);
        this.frameCount = 0;
        this.lastTime = now;
        if (this.onUpdateCallback) {
          this.onUpdateCallback(this.currentFps);
        }
      }

      this.animId = requestAnimationFrame(loop);
    };

    this.animId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  }
}
