import { buildMonitor, MonitorSpec } from './monitorSchema';

export interface RssNewsItem {
  id: string;
  title: string;
  link: string;
  pubDate: string;
  summary: string;
  thumbnail?: string;
  panelHighlight: string;
  colorManagementNote: string;
  extractedMonitor?: MonitorSpec;
}

const STORAGE_KEY_RSS = 'colorlab_custom_rss_items';

export const DEFAULT_RSS_ITEMS: RssNewsItem[] = [
  {
    id: 'f88f1112',
    title: 'LG 45GX950C UltraGear evo ra mắt với tấm nền Tandem WOLED 1700-nit 5K2K 165Hz',
    link: 'https://www.displayspecifications.com/en/news/f88f1112',
    pubDate: '17/12/2026',
    summary:
      'Thế hệ thứ 3 dòng UltraGear evo GX9 sử dụng tấm nền 45-inch 5K2K (5120 x 2160) Tandem WOLED độ sáng đỉnh 1700 nits, tần số quét 165Hz trước thềm CES 2027.',
    panelHighlight: 'Tandem WOLED • 5K2K • 1700 nits',
    colorManagementNote:
      'Cấu trúc OLED xếp chồng 2 lớp phát sáng (Tandem) tăng độ bền quang học nhưng vẫn có cơ chế ABL; khi cân màu SDR bằng DisplayCAL bắt buộc bật White Drift Compensation.',
  },
  {
    id: '0ac01110',
    title: 'Philips Evnia 32M4N6801Z ra mắt với tấm nền 4th Gen Penta Tandem QD-OLED Edge 4K',
    link: 'https://www.displayspecifications.com/en/news/0ac01110',
    pubDate: '16/12/2026',
    summary:
      'Màn hình 31.5-inch 4K (3840 x 2160, 138 PPI) trang bị tấm nền QD-OLED Edge thế hệ thứ 4 cấu trúc Penta Tandem, đạt độ phủ 99.9% sRGB & 99% DCI-P3.',
    panelHighlight: '4th Gen Penta Tandem QD-OLED • 4K 138 PPI',
    colorManagementNote:
      'Đỉnh phổ Quantum Dot rất hẹp và tinh khiết — cần nạp đúng file QD-OLED Spectral Correction cho mắt đo X-Rite i1 Display Pro để không bị lệch điểm trắng D65.',
  },
  {
    id: 'b6141111',
    title: 'Hisense & LG công bố kiến trúc Multi-Primary RGB MiniLED & Quad Color Micro RGB (CES 2027)',
    link: 'https://www.displayspecifications.com/en/news/b6141111',
    pubDate: '17/12/2026',
    summary:
      'Bước nhảy vọt từ đèn nền LED xanh dương/trắng sang hệ thống đèn nền 4 màu gốc (Four-primary RGB MiniLED / Micro RGB) giúp tăng độ tinh khiết quang phổ vượt chuẩn BT.2020.',
    panelHighlight: 'Multi-Primary RGB MiniLED',
    colorManagementNote:
      'Đèn nền đa màu sơ cấp mới có bước sóng cực hẹp nên các thiết bị đo Colorimeter bắt buộc phải cập nhật ma trận phổ (EDR/CCSS) đo từ Spectrophotometer.',
  },
  {
    id: '689a110c',
    title: 'Gigabyte GO32U18 trình làng: 31.5-inch 4K 180Hz Samsung 4th-Gen QD-OLED Edge',
    link: 'https://www.displayspecifications.com/en/news/689a110c',
    pubDate: '09/12/2026',
    summary:
      'Sử dụng tấm nền QD-OLED Edge thế hệ 4 của Samsung Display với vật liệu phát xạ EL Gen 3 và cấu trúc Penta Tandem, tối ưu cho cả gaming lẫn sáng tạo nội dung 4K.',
    panelHighlight: 'Samsung QD-OLED Gen 4 • EL Gen 3',
    colorManagementNote:
      'Lưu ý cấu trúc subpixel tam giác (Triangular RGB) đặc trưng của QD-OLED; mật độ 140 PPI ở 31.5" 4K giúp giảm hẳn hiện tượng viền màu chữ (color fringing).',
  },
  {
    id: '53fb1104',
    title: 'HKC Apex 27H180E: Màn hình 27-inch 5K (218 PPI) QD-Mini LED 2304 vùng sáng',
    link: 'https://www.displayspecifications.com/en/news/53fb1104',
    pubDate: '05/12/2026',
    summary:
      'Sự kết hợp hiếm có giữa độ phân giải chuẩn Retina 5120 x 2880 (218 PPI) trên tấm nền Fast IPS và đèn nền Quantum Dot Mini-LED 2304 vùng Local Dimming phục vụ song song đồ họa & gaming.',
    panelHighlight: '5K 218 PPI • 2304-Zone QD-MiniLED',
    colorManagementNote:
      'Khi cân màu làm ảnh tĩnh / in ấn trên màn Mini-LED đa vùng, nên TẮT Local Dimming trong lúc đo patch ICC để tránh thuật toán làm tối cục bộ gây sai lệch đường cong Gamma 2.2!',
  },
  {
    id: 'f3b91101',
    title: 'AOC AGON AG277QZDP & TCL 32X3B trang bị tấm nền Primary RGB Tandem WOLED mới',
    link: 'https://www.displayspecifications.com/en/news/f3b91101',
    pubDate: '01/12/2026',
    summary:
      'Kiến trúc OLED xếp chồng 4 lớp (Primary RGB Tandem 1.0 - RGWB) của LG Display đạt 280Hz, cải thiện độ sáng trắng toàn màn hình và độ trong trẻo vùng tối.',
    panelHighlight: 'Primary RGB Tandem WOLED • RGWB',
    colorManagementNote:
      'Do có thêm điểm ảnh phụ Trắng (RGWB), mắt đo phổ thông nếu để chế độ LCD W-LED sẽ đo sai nhiệt độ màu ~250K; cần chọn đúng phổ WOLED trong DisplayCAL.',
  },
  {
    id: '840710fc',
    title: 'Titan Army G34E9T ra mắt với tấm nền 5th-Gen V-Stripe QD-OLED 360Hz',
    link: 'https://www.displayspecifications.com/en/news/840710fc',
    pubDate: '30/11/2026',
    summary:
      'Sử dụng tấm nền Samsung QD-OLED thế hệ 5 kích thước 34-inch UWQHD (3440 x 1440) với bố cục điểm ảnh V-Stripe RGB mới giúp hiển thị văn bản sắc nét hơn hẳn đời cũ.',
    panelHighlight: '5th Gen V-Stripe QD-OLED • 360Hz',
    colorManagementNote:
      'Cấu trúc V-Stripe cải thiện độ nét font chữ trên Windows ClearType, đồng thời giữ nguyên dải màu ~99% DCI-P3 / 98% Adobe RGB rất rộng.',
  },
];

export function getSavedRssItems(): RssNewsItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RSS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_RSS_ITEMS;
}

export function saveRssItems(items: RssNewsItem[]): void {
  localStorage.setItem(STORAGE_KEY_RSS, JSON.stringify(items));
}

/**
 * Bóc tách file XML RSS từ DisplaySpecifications.com (như nội dung người dùng dán vào)
 * Tự động tạo danh sách Tin tức tấm nền + trích xuất các mẫu màn hình mới vào kho tra cứu!
 */
export function parseDisplaySpecsRssXml(xmlText: string): {
  newsItems: RssNewsItem[];
  extractedMonitors: MonitorSpec[];
} {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText.trim(), 'text/xml');
  const itemNodes = Array.from(doc.querySelectorAll('item'));

  if (itemNodes.length === 0) {
    throw new Error('Không tìm thấy thẻ <item> hợp lệ trong nội dung XML RSS.');
  }

  const newsItems: RssNewsItem[] = [];
  const extractedMonitors: MonitorSpec[] = [];

  for (const node of itemNodes) {
    const title = (node.querySelector('title')?.textContent || '').trim();
    const link = (node.querySelector('link')?.textContent || '').trim();
    const pubRaw = (node.querySelector('pubDate')?.textContent || '').trim();
    const descHtml = node.querySelector('description')?.textContent || '';

    // Strip HTML tags from CDATA description
    const tmpDiv = document.createElement('div');
    tmpDiv.innerHTML = descHtml;
    const imgEl = tmpDiv.querySelector('img');
    const thumbnail = imgEl?.getAttribute('src') || undefined;
    const plainDesc = (tmpDiv.textContent || '').replace(/\s+/g, ' ').trim();

    const pubDate = pubRaw
      ? new Date(pubRaw).toLocaleDateString('vi-VN')
      : 'Mới cập nhật';

    const combined = `${title} ${plainDesc}`;
    const isTv = /\bTVs?\b|\btelevision\b|116-inch|98C6|85C6/i.test(title);

    // Detect panel technology for colorist commentary
    let panelHighlight = 'Display Tech Update';
    let colorManagementNote =
      'Kiểm tra chủng loại đèn nền trước khi chọn file Spectral Correction trong DisplayCAL.';

    if (/QD-OLED/i.test(combined)) {
      panelHighlight = 'QD-OLED (Quantum Dot OLED)';
      colorManagementNote =
        'Phổ Quantum Dot OLED rất rộng (~99% P3) — áp file QD-OLED Correction và bật White Drift Compensation khi đo.';
    } else if (/WOLED|W-OLED|OLED/i.test(combined)) {
      panelHighlight = 'Tandem / W-OLED';
      colorManagementNote =
        'Tấm nền WOLED có pixel phụ trắng (RGWB) — áp phổ W-OLED trong DisplayCAL và bật White Drift Compensation.';
    } else if (/Mini\s*LED|MiniLED/i.test(combined)) {
      panelHighlight = 'QD-Mini LED Local Dimming';
      colorManagementNote =
        'Nên tắt Local Dimming khi đo lập bảng LUT SDR Gamma 2.2 để tránh sai lệch độ sáng từng patch màu.';
    } else if (/IPS/i.test(combined)) {
      panelHighlight = 'Fast / Wide-Gamut IPS';
      colorManagementNote =
        'Nếu độ phủ >= 90% DCI-P3, hãy nạp file LCD PFS Phosphor WLED cho mắt đo X-Rite i1 Display Pro.';
    }

    let extractedMonitor: MonitorSpec | undefined;

    // Try extracting desktop monitor specifications into a searchable MonitorSpec!
    if (!isTv) {
      const brandMatch = title.match(
        /\b(Dell|ASUS|Asus|LG|BenQ|Samsung|MSI|Gigabyte|AOC|Philips|ViewSonic|HKC|TCL|Titan Army|ASRock|Acer|HP|Lenovo|Xiaomi|Redmi|InnoCN|KTC|KOORUI|Sony|EIZO)\b/
      );
      // Match model code like 45GX950C, 32M4N6801Z, PG27QSH, GO32U18, XG27AQDMES-R, 322URDY24, 27H180E, AG277QZDP...
      const modelMatch = title.match(/\b([A-Z0-9]{2,}[A-Z0-9-]*\d[A-Z0-9-]*)\b/);

      if (brandMatch && modelMatch) {
        const brand = brandMatch[1] === 'Asus' ? 'ASUS' : brandMatch[1];
        const model = modelMatch[1];
        const sizeMatch = combined.match(/(\d{2}(?:\.\d)?)-inch/i);
        const size = sizeMatch ? parseFloat(sizeMatch[1]) : 27;

        let resW = 2560;
        let resH = 1440;
        const explicitRes = combined.match(/(\d{4})\s*[x×]\s*(\d{3,4})/);
        if (explicitRes) {
          resW = parseInt(explicitRes[1], 10);
          resH = parseInt(explicitRes[2], 10);
        } else if (/\b5K2K\b/i.test(combined)) {
          resW = 5120;
          resH = 2160;
        } else if (/\b5K\b/i.test(combined)) {
          resW = 5120;
          resH = 2880;
        } else if (/\b4K\b|\bUHD\b/i.test(combined)) {
          resW = 3840;
          resH = 2160;
        } else if (/\bFHD\b|\bFull HD\b/i.test(combined)) {
          resW = 1920;
          resH = 1080;
        } else if (/\bUWQHD\b/i.test(combined)) {
          resW = 3440;
          resH = 1440;
        }

        const hzMatch = combined.match(/(\d{2,4})\s*Hz/i);
        const refreshRate = hzMatch ? parseInt(hzMatch[1], 10) : 144;

        const nitsMatch = combined.match(/(\d{3,4})\s*nits/i);
        const brightness = nitsMatch ? Math.min(1000, parseInt(nitsMatch[1], 10)) : 350;

        const p3Match = combined.match(/(\d{2}(?:\.\d)?)%\s*(?:of the\s*)?DCI-P3/i);
        const dciP3 = p3Match ? parseFloat(p3Match[1]) : /OLED|Mini\s*LED/i.test(combined) ? 98.5 : 94;

        const isOled = /OLED/i.test(combined);
        const isMiniLed = /Mini\s*LED|MiniLED/i.test(combined);
        const panelType = /QD-OLED/i.test(combined)
          ? 'QD-OLED'
          : /Tandem WOLED|WOLED/i.test(combined)
          ? 'Tandem WOLED'
          : isMiniLed
          ? 'Fast IPS Mini-LED'
          : 'Fast IPS';

        const panelMfg = /QD-OLED/i.test(combined)
          ? 'Samsung Display'
          : /WOLED/i.test(combined)
          ? 'LG Display'
          : 'BOE / AUO';

        const backlight = isOled
          ? 'Self-emissive OLED'
          : isMiniLed
          ? 'Quantum Dot Mini-LED'
          : 'W-LED (PFS Phosphor)';

        extractedMonitor = buildMonitor({
          brand,
          series: 'RSS New Release',
          model,
          year: new Date().getFullYear(),
          size,
          resW,
          resH,
          panelType,
          panelManufacturer: panelMfg,
          backlight,
          colorDepth: isOled ? 'True 10-bit' : '10-bit (8-bit + FRC)',
          brightness,
          contrast: isOled ? '1,500,000:1' : '1000:1',
          refreshRate,
          gamut: { srgb: 100, dciP3 },
          customVerdict: `Trích xuất tự động từ bản tin RSS DisplaySpecifications (${pubDate}): ${plainDesc.slice(
            0,
            180
          )}...`,
        });

        extractedMonitors.push(extractedMonitor);
      }
    }

    newsItems.push({
      id: link.split('/').pop() || `rss-${newsItems.length}`,
      title,
      link: link || 'https://www.displayspecifications.com/en',
      pubDate,
      summary: plainDesc,
      thumbnail,
      panelHighlight,
      colorManagementNote,
      extractedMonitor,
    });
  }

  return { newsItems, extractedMonitors };
}

/**
 * Bóc tách nội dung Copy-Paste trực tiếp từ trang thông số chi tiết DisplaySpecifications.com
 * (Ví dụ người dùng mở trang Dell U2723QE trên DisplaySpecifications, nhấn Ctrl+A -> Ctrl+C rồi dán vào)
 */
export function parsePastedDisplaySpecsPage(rawText: string): MonitorSpec {
  const getLineVal = (labelRegex: RegExp): string => {
    const match = rawText.match(labelRegex);
    return match?.[1]?.trim() || '';
  };

  const brand =
    getLineVal(/Brand[\s\S]{0,80}?\n([A-Za-z0-9 -]+)\n/i) ||
    getLineVal(/Home\s*›\s*([A-Za-z0-9 ]+)\s*›/i) ||
    'Custom';
  const series = getLineVal(/Series[\s\S]{0,90}?\n([A-Za-z0-9 -]+)\n/i) || '';
  const model =
    getLineVal(/Model\n(?:Designation of the model\.\n)?([A-Za-z0-9/_ -]+)\n/i) ||
    getLineVal(/›\s*([A-Za-z0-9-]+)\s*\n/i) ||
    `Model-${Date.now().toString().slice(-4)}`;
  const yearMatch = rawText.match(/Model year[\s\S]{0,80}?\b(20\d{2})\b/i);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : 2024;

  const sizeMatch =
    rawText.match(/Display:\s*(\d{2}(?:\.\d)?)\s*in/i) ||
    rawText.match(/Size class[\s\S]{0,160}?(\d{2}(?:\.\d)?)\s*in/i);
  const size = sizeMatch ? parseFloat(sizeMatch[1]) : 27;

  const resMatch = rawText.match(/(\d{3,4})\s*[x×]\s*(\d{3,4})\s*pixels/i);
  const resW = resMatch ? parseInt(resMatch[1], 10) : 2560;
  const resH = resMatch ? parseInt(resMatch[2], 10) : 1440;

  const panelMfg =
    getLineVal(/Panel manufacturer[\s\S]{0,90}?▶?\s*([A-Za-z0-9 ()/-]+)\n/i) || 'OEM Panel';
  const panelModel =
    getLineVal(/Panel model[\s\S]{0,90}?▶?\s*([A-Za-z0-9._-]+)\n/i) || 'OEM Cell';
  const panelType =
    getLineVal(/Display:\s*\d{2}(?:\.\d)?\s*in,\s*([^,]+),/i) ||
    (rawText.match(/\b(QD-OLED|W-OLED|IPS Black|Nano IPS|AH-IPS|Fast IPS|IPS|VA|TN)\b/i)?.[1] ??
      'IPS');

  const backlight =
    getLineVal(/Display:\s*\d{2}(?:\.\d)?\s*in,\s*[^,]+,\s*([^,]+),/i) ||
    (rawText.match(/\b(W-LED|Mini-LED|GB-r-LED|Quantum Dot|OLED)\b/i)?.[1] ?? 'W-LED');

  const is10Bit = /10\s*bits/i.test(rawText);
  const hasFrc = /8\s*bits\s*\+\s*FRC|FRC[\s\S]{0,250}?\bYes\b/i.test(rawText);
  const colorDepth = is10Bit
    ? hasFrc
      ? '10-bit (8-bit + FRC)'
      : 'True 10-bit'
    : hasFrc
    ? '8-bit (6-bit + FRC)'
    : '8-bit';

  const brightMatch = rawText.match(/Brightness:\s*(\d{2,4})\s*cd\/m/i);
  const brightness = brightMatch ? parseInt(brightMatch[1], 10) : 350;

  const contrastMatch = rawText.match(/Static contrast:\s*([\d, ]+\s*:\s*1)/i);
  const contrast = contrastMatch ? contrastMatch[1].replace(/\s+/g, '') : '1000:1';

  const hzMatch =
    rawText.match(/Refresh rate:\s*\d+\s*Hz\s*-\s*(\d+)\s*Hz/i) ||
    rawText.match(/(\d{2,3})\s*Hz/i);
  const refreshRate = hzMatch ? parseInt(hzMatch[1], 10) : 60;

  const srgbMatch = rawText.match(/sRGB[:\s≈]*(\d{2,3}(?:\.\d)?)\s*%/i);
  const adobeMatch = rawText.match(/Adobe RGB[:\s≈]*(\d{2,3}(?:\.\d)?)\s*%/i);
  const p3Match = rawText.match(/DCI-P3[:\s≈]*(\d{2,3}(?:\.\d)?)\s*%/i);

  return buildMonitor({
    brand: brand.trim(),
    series: series.trim(),
    model: model.trim(),
    year,
    size,
    resW,
    resH,
    panelType: panelType.trim(),
    panelManufacturer: panelMfg.replace(/^▶\s*/, '').trim(),
    panelModel: panelModel.replace(/^▶\s*/, '').trim(),
    backlight: backlight.trim(),
    colorDepth,
    brightness,
    contrast,
    refreshRate,
    gamut: {
      srgb: srgbMatch ? parseFloat(srgbMatch[1]) : 99,
      adobeRgb: adobeMatch ? parseFloat(adobeMatch[1]) : undefined,
      dciP3: p3Match ? parseFloat(p3Match[1]) : undefined,
    },
    customVerdict:
      'Thông số được bóc tách trực tiếp từ bảng dữ liệu gốc DisplaySpecifications.com do bạn nhập vào.',
  });
}
