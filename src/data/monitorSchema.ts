export interface MonitorSpec {
  id: string;
  brand: string;
  series: string;
  model: string;
  fullName: string;
  aliases: string[];
  year: number;
  size: number; // Nominal size class in inches (e.g. 27)
  actualDiagonalIn: number; // Actual diagonal (e.g. 26.96)
  resW: number;
  resH: number;
  resolution: string;
  resolutionLabel: string;
  aspectRatio: string;
  aspectDecimal: string;
  ppi: number;
  ppcm: number;
  pixelPitchMm: number;
  widthMm: number;
  heightMm: number;
  diagonalMm: number;
  displayAreaPercent: number;
  panelType: string;
  panelManufacturer: string;
  panelModel: string;
  backlight: string;
  colorDepth: string;
  bitsTotal: number;
  colorsCount: string;
  frc: boolean;
  brightness: number; // cd/m²
  contrast: string;
  viewingAngles: string;
  refreshRate: number; // Hz
  refreshRange: string;
  responseTimeGtG: string;
  surface: string;
  gamut: {
    srgb: number;
    adobeRgb?: number;
    dciP3?: number;
    rec709?: number;
    ntsc?: number;
  };
  factoryCalibrated: string;
  hardwareLut?: string;
  ports: string;
  dimensionsMm?: string;
  weightKg?: number;
  calibrationAdvice: {
    displayCalCorrection: string;
    needsWhiteDriftComp: boolean;
    recommendedPreset: string;
    colorVerdict: string;
    tier: 'reference' | 'pro-creator' | 'standard-srgb' | 'gaming-wide';
  };
  displaySpecsQuery: string;
}

export interface CompactMonitorInput {
  brand: string;
  series: string;
  model: string;
  year: number;
  aliases?: string[];
  size: number;
  actualDiagonalIn?: number;
  resW: number;
  resH: number;
  panelType: string;
  panelManufacturer: string;
  panelModel?: string;
  backlight: string;
  colorDepth: '8-bit (6-bit + FRC)' | '8-bit' | '10-bit (8-bit + FRC)' | 'True 10-bit';
  brightness: number;
  contrast: string;
  refreshRate: number;
  refreshRange?: string;
  responseTimeGtG?: string;
  surface?: string;
  gamut: {
    srgb: number;
    adobeRgb?: number;
    dciP3?: number;
    rec709?: number;
    ntsc?: number;
  };
  factoryCalibrated?: string;
  hardwareLut?: string;
  ports?: string;
  dimensionsMm?: string;
  weightKg?: number;
  tier?: 'reference' | 'pro-creator' | 'standard-srgb' | 'gaming-wide';
  customCorrection?: string;
  customVerdict?: string;
}

function getResolutionLabel(w: number, h: number): string {
  if (w === 1920 && h === 1080) return 'Full HD (FHD) / 1080p';
  if (w === 1920 && h === 1200) return 'WUXGA / 16:10 / 1200p';
  if (w === 2560 && h === 1080) return 'UltraWide FHD (WFHD)';
  if (w === 2560 && h === 1440) return 'Quad HD (QHD) / 2K / 1440p';
  if (w === 2560 && h === 1600) return 'WQXGA / 16:10 / 1600p';
  if (w === 2560 && h === 2880) return 'SDQHD (DualUp 16:18)';
  if (w === 2880 && h === 1800) return '2.8K Retina / QHD+';
  if (w === 3024 && h === 1964) return 'Liquid Retina XDR 14"';
  if (w === 3456 && h === 2234) return 'Liquid Retina XDR 16"';
  if (w === 3440 && h === 1440) return 'UltraWide QHD (UWQHD)';
  if (w === 3840 && h === 1600) return 'UltraWide QHD+ (38")';
  if (w === 3840 && h === 2160) return 'Ultra HD (UHD) / 4K / 2160p';
  if (w === 3840 && h === 2400) return 'WQUXGA (4K+ 16:10)';
  if (w === 3840 && h === 2560) return '4K+ (3:2 MateView)';
  if (w === 4480 && h === 2520) return '4.5K Retina';
  if (w === 5120 && h === 1440) return 'Dual QHD (32:9 Super UltraWide)';
  if (w === 5120 && h === 2160) return '5K2K UltraWide (WUHD)';
  if (w === 5120 && h === 2880) return '5K Ultra HD+ Retina';
  if (w === 6016 && h === 3384) return '6K Retina XDR';
  return `${w} x ${h} pixels`;
}

function getAspectRatioString(w: number, h: number): { ratio: string; decimal: string } {
  const dec = (w / h).toFixed(3);
  const eps = 0.03;
  const r = w / h;
  if (Math.abs(r - 16 / 9) < eps) return { ratio: '16:9', decimal: `${dec}:1` };
  if (Math.abs(r - 16 / 10) < eps) return { ratio: '16:10', decimal: `${dec}:1` };
  if (Math.abs(r - 3 / 2) < eps) return { ratio: '3:2', decimal: `${dec}:1` };
  if (Math.abs(r - 21 / 9) < 0.08) return { ratio: '21:9', decimal: `${dec}:1` };
  if (Math.abs(r - 32 / 9) < 0.08) return { ratio: '32:9', decimal: `${dec}:1` };
  if (Math.abs(r - 16 / 18) < eps) return { ratio: '16:18', decimal: `${dec}:1` };
  return { ratio: `${w}:${h}`, decimal: `${dec}:1` };
}

export function buildMonitor(input: CompactMonitorInput): MonitorSpec {
  const diagIn = input.actualDiagonalIn ?? Number((input.size - 0.04).toFixed(2));
  const diagPixels = Math.hypot(input.resW, input.resH);
  const widthIn = diagIn * (input.resW / diagPixels);
  const heightIn = diagIn * (input.resH / diagPixels);

  const diagonalMm = Number((diagIn * 25.4).toFixed(2));
  const widthMm = Number((widthIn * 25.4).toFixed(2));
  const heightMm = Number((heightIn * 25.4).toFixed(2));
  const pixelPitchMm = Number((widthMm / input.resW).toFixed(4));
  const ppi = Math.round(diagPixels / diagIn);
  const ppcm = Math.round(ppi / 2.54);

  const { ratio, decimal } = getAspectRatioString(input.resW, input.resH);
  const is10Bit = input.colorDepth.includes('10-bit');
  const frc = input.colorDepth.includes('FRC');
  const bitsTotal = is10Bit ? 30 : 24;
  const colorsCount = is10Bit ? '1073741824 colors (30 bits / 1.07 tỷ màu)' : '16777216 colors (24 bits / 16.7 triệu màu)';

  // Infer DisplayCAL spectral correction & calibration notes
  const pLower = `${input.panelType} ${input.backlight}`.toLowerCase();
  let correction = input.customCorrection || 'LCD White LED family (AC, LG, Samsung)';
  let needsWhiteDriftComp = false;

  if (!input.customCorrection) {
    if (pLower.includes('qd-oled')) {
      correction = 'QD-OLED Spectral Correction (Samsung Display Quantum Dot OLED)';
      needsWhiteDriftComp = true;
    } else if (pLower.includes('w-oled') || pLower.includes('woled') || pLower.includes('oled')) {
      correction = 'RGB / W-OLED Spectral Correction (LG Display WOLED)';
      needsWhiteDriftComp = true;
    } else if (pLower.includes('gb-r-led') || pLower.includes('gb-led')) {
      correction = 'LCD RG Phosphor / GB-r-LED family (Wide Gamut Reference)';
    } else if (pLower.includes('mini-led')) {
      correction = 'Mini-LED PFS Phosphor / Quantum Dot WLED';
      needsWhiteDriftComp = input.brand === 'Apple';
    } else if (pLower.includes('quantum dot') || pLower.includes('qled')) {
      correction = 'Quantum Dot LED (QD-LED Wide Gamut)';
    } else if (
      pLower.includes('pfs') ||
      pLower.includes('nano ips') ||
      pLower.includes('ips black') ||
      (input.gamut.dciP3 && input.gamut.dciP3 >= 92)
    ) {
      correction = 'LCD PFS Phosphor WLED family (94–99% DCI-P3)';
    }
  } else if (pLower.includes('oled') || (pLower.includes('mini-led') && input.brand === 'Apple')) {
    needsWhiteDriftComp = true;
  }

  // Tier inference
  let tier = input.tier;
  if (!tier) {
    if (input.hardwareLut || (input.gamut.adobeRgb && input.gamut.adobeRgb >= 97) || pLower.includes('oled')) {
      tier = input.refreshRate >= 144 && !input.series.toLowerCase().includes('proart') ? 'gaming-wide' : 'reference';
    } else if (input.refreshRate >= 144) {
      tier = 'gaming-wide';
    } else if ((input.gamut.dciP3 && input.gamut.dciP3 >= 90) || input.resW >= 2560) {
      tier = 'pro-creator';
    } else {
      tier = 'standard-srgb';
    }
  }

  const recommendedPreset = needsWhiteDriftComp
    ? 'Tắt ABL/TrueTone • Bật White Drift Comp • D65 • Gamma 2.2 @ 120–150 cd/m²'
    : input.gamut.adobeRgb && input.gamut.adobeRgb >= 95
    ? 'Native Wide Gamut • D65 • Gamma 2.2 @ 120–160 cd/m² (In ấn: Bật BPC)'
    : 'Custom RGB Gain • D65 (6500K) • Gamma 2.2 @ 120–160 cd/m²';

  const defaultVerdict =
    tier === 'reference'
      ? `Dòng màn hình phân khúc tham chiếu (${input.panelType}, tấm nền ${input.panelManufacturer}). Cần đo kiểm định kỳ bằng X-Rite i1 Display Pro với phổ ${correction} để duy trì chuẩn ΔE < 1 cho nhiếp ảnh, in ấn và dựng phim.`
      : tier === 'gaming-wide'
      ? `Màn hình tần số quét cao ${input.refreshRate}Hz có không gian màu gốc rất rộng (${input.gamut.dciP3 || 95}% DCI-P3) nên mặc định thường rực đỏ/cam. Sau khi cân tạo ICC Profile bằng DisplayCAL, vừa chơi game mượt vừa làm Photoshop/Video chuẩn màu.`
      : tier === 'pro-creator'
      ? `Tấm nền ${input.panelType} (${input.panelManufacturer}) độ phân giải ${input.resW}x${input.resH} rất phù hợp cho retouch ảnh, thiết kế & dựng clip. Nạp ICC Profile riêng giúp khóa điểm trắng chuẩn D65 và tránh sai lệch skintone.`
      : `Màn hình chuẩn sRGB lành tính. Đèn nền ${input.backlight} thường ngả vàng/xanh nhẹ theo thời gian sử dụng; cân chỉnh OSD RGB Gain + Profiling giúp màu sắc trung thực sát giới hạn vật lý nhất.`;

  const slug = `${input.brand}-${input.model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const baseAliases = [
    input.model.toLowerCase(),
    `${input.brand} ${input.model}`.toLowerCase(),
    `${input.series} ${input.model}`.toLowerCase(),
    ...(input.aliases || []).map((a) => a.toLowerCase()),
  ];

  return {
    id: slug,
    brand: input.brand,
    series: input.series,
    model: input.model,
    fullName: `${input.size}" ${input.brand} ${input.series ? input.series + ' ' : ''}${input.model}`,
    aliases: Array.from(new Set(baseAliases)),
    year: input.year,
    size: input.size,
    actualDiagonalIn: diagIn,
    resW: input.resW,
    resH: input.resH,
    resolution: `${input.resW} x ${input.resH} pixels`,
    resolutionLabel: getResolutionLabel(input.resW, input.resH),
    aspectRatio: ratio,
    aspectDecimal: decimal,
    ppi,
    ppcm,
    pixelPitchMm,
    widthMm,
    heightMm,
    diagonalMm,
    displayAreaPercent: 92.5,
    panelType: input.panelType,
    panelManufacturer: input.panelManufacturer,
    panelModel: input.panelModel || 'OEM Custom Cell',
    backlight: input.backlight,
    colorDepth: input.colorDepth,
    bitsTotal,
    colorsCount,
    frc,
    brightness: input.brightness,
    contrast: input.contrast,
    viewingAngles: '178° / 178°',
    refreshRate: input.refreshRate,
    refreshRange: input.refreshRange || `48 Hz - ${input.refreshRate} Hz`,
    responseTimeGtG: input.responseTimeGtG || (pLower.includes('oled') ? '0.03 ms' : input.refreshRate >= 144 ? '1 ms' : '5 ms'),
    surface: input.surface || 'Anti-glare, 3H Matte (Nhám chống chói)',
    gamut: input.gamut,
    factoryCalibrated: input.factoryCalibrated || 'Tiêu chuẩn xuất xưởng nhà sản xuất',
    hardwareLut: input.hardwareLut,
    ports: input.ports || 'DisplayPort 1.4, HDMI 2.0',
    dimensionsMm: input.dimensionsMm,
    weightKg: input.weightKg,
    calibrationAdvice: {
      displayCalCorrection: correction,
      needsWhiteDriftComp,
      recommendedPreset,
      colorVerdict: input.customVerdict || defaultVerdict,
      tier,
    },
    displaySpecsQuery: `${input.brand} ${input.model}`,
  };
}
