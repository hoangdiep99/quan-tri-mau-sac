export interface ImageColorDiagnosis {
  fileName: string;
  fileSizeKB: number;
  format: 'JPEG' | 'PNG' | 'WebP' | 'Khác';
  width?: number;
  height?: number;
  bitDepth?: number;
  colorModel: 'RGB' | 'CMYK' | 'Grayscale' | 'Không rõ';
  hasEmbeddedIcc: boolean;
  iccProfileName: string | null;
  iccColorSpace?: string;
  exifColorSpace?: 'sRGB (EXIF Tag)' | 'Uncalibrated / Adobe RGB (EXIF Tag)' | null;
  pngSrgbChunk?: boolean;
  status: 'safe-srgb' | 'warning-wide' | 'danger-untagged-or-cmyk';
  headline: string;
  explanation: string;
  fixGuide: string;
}

function readAscii(bytes: Uint8Array, start: number, len: number): string {
  let out = '';
  const end = Math.min(bytes.length, start + len);
  for (let i = start; i < end; i++) {
    if (bytes[i] === 0) break;
    out += String.fromCharCode(bytes[i]);
  }
  return out.trim();
}

function readUtf16BE(bytes: Uint8Array, start: number, byteLen: number): string {
  let out = '';
  const end = Math.min(bytes.length - 1, start + byteLen);
  for (let i = start; i < end; i += 2) {
    const code = (bytes[i] << 8) | bytes[i + 1];
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

export function parseIccProfileBytes(icc: Uint8Array): {
  description: string | null;
  colorSpace: string;
} {
  if (icc.length < 132) {
    return { description: null, colorSpace: 'RGB' };
  }
  const view = new DataView(icc.buffer, icc.byteOffset, icc.byteLength);
  const colorSpace = readAscii(icc, 16, 4);
  const tagCount = view.getUint32(128, false);

  let description: string | null = null;
  const maxTags = Math.min(tagCount, 120);

  for (let i = 0; i < maxTags; i++) {
    const entryOffset = 132 + i * 12;
    if (entryOffset + 12 > icc.length) break;
    const sig = readAscii(icc, entryOffset, 4);
    if (sig === 'desc') {
      const tagOffset = view.getUint32(entryOffset + 4, false);
      const tagSize = view.getUint32(entryOffset + 8, false);
      if (tagOffset + 12 <= icc.length && tagSize >= 12) {
        const typeSig = readAscii(icc, tagOffset, 4);
        if (typeSig === 'desc') {
          const asciiLen = view.getUint32(tagOffset + 8, false);
          description = readAscii(icc, tagOffset + 12, Math.min(asciiLen, 200));
        } else if (typeSig === 'mluc' && tagOffset + 28 <= icc.length) {
          const recordCount = view.getUint32(tagOffset + 8, false);
          if (recordCount >= 1) {
            const strLen = view.getUint32(tagOffset + 20, false);
            const strRelOffset = view.getUint32(tagOffset + 24, false);
            if (tagOffset + strRelOffset + strLen <= icc.length) {
              description = readUtf16BE(icc, tagOffset + strRelOffset, Math.min(strLen, 300));
            }
          }
        }
      }
      break;
    }
  }

  return { description, colorSpace };
}

function parseExifColorSpace(exifPayload: Uint8Array): ImageColorDiagnosis['exifColorSpace'] {
  // Starts after "Exif\0\0"
  if (exifPayload.length < 14) return null;
  const little = exifPayload[0] === 0x49 && exifPayload[1] === 0x49;
  const view = new DataView(exifPayload.buffer, exifPayload.byteOffset, exifPayload.byteLength);
  const getU16 = (o: number) => view.getUint16(o, little);
  const getU32 = (o: number) => view.getUint32(o, little);

  const ifd0 = getU32(4);
  if (ifd0 + 2 > exifPayload.length) return null;
  const count0 = getU16(ifd0);
  let exifIfdOffset = 0;

  for (let i = 0; i < Math.min(count0, 64); i++) {
    const off = ifd0 + 2 + i * 12;
    if (off + 12 > exifPayload.length) break;
    if (getU16(off) === 0x8769) {
      exifIfdOffset = getU32(off + 8);
      break;
    }
  }

  if (!exifIfdOffset || exifIfdOffset + 2 > exifPayload.length) return null;
  const countExif = getU16(exifIfdOffset);
  for (let i = 0; i < Math.min(countExif, 80); i++) {
    const off = exifIfdOffset + 2 + i * 12;
    if (off + 12 > exifPayload.length) break;
    if (getU16(off) === 0xa001) {
      const val = getU16(off + 8);
      if (val === 1) return 'sRGB (EXIF Tag)';
      if (val === 2 || val === 0xffff) return 'Uncalibrated / Adobe RGB (EXIF Tag)';
    }
  }
  return null;
}

async function decompressZlib(compressed: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    const ds = new DecompressionStream('deflate');
    const writer = ds.writable.getWriter();
    writer.write(compressed as unknown as BufferSource);
    writer.close();
    const res = new Response(ds.readable);
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

export async function inspectImageFile(file: File): Promise<ImageColorDiagnosis> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);
  const fileSizeKB = Math.round(file.size / 1024);

  let format: ImageColorDiagnosis['format'] = 'Khác';
  let width: number | undefined;
  let height: number | undefined;
  let bitDepth: number | undefined;
  let colorModel: ImageColorDiagnosis['colorModel'] = 'RGB';
  let hasEmbeddedIcc = false;
  let iccProfileName: string | null = null;
  let iccColorSpace: string | undefined;
  let exifColorSpace: ImageColorDiagnosis['exifColorSpace'] = null;
  let pngSrgbChunk = false;

  // 1. JPEG
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    format = 'JPEG';
    const iccChunks: Array<{ seq: number; data: Uint8Array }> = [];
    let offset = 2;

    while (offset + 4 <= bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset++;
        continue;
      }
      while (offset < bytes.length && bytes[offset] === 0xff) offset++;
      if (offset >= bytes.length) break;
      const marker = bytes[offset++];

      if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if (offset + 2 > bytes.length) break;

      const segLen = view.getUint16(offset, false);
      if (segLen < 2 || offset + segLen > bytes.length) break;
      const segStart = offset + 2;
      const payloadLen = segLen - 2;

      // APP2: ICC_PROFILE\0
      if (marker === 0xe2 && payloadLen > 14 && readAscii(bytes, segStart, 11) === 'ICC_PROFILE') {
        const seq = bytes[segStart + 12];
        iccChunks.push({
          seq,
          data: bytes.subarray(segStart + 14, segStart + payloadLen),
        });
      }

      // APP1: Exif\0\0
      if (marker === 0xe1 && payloadLen > 8 && readAscii(bytes, segStart, 4) === 'Exif') {
        exifColorSpace = parseExifColorSpace(bytes.subarray(segStart + 6, segStart + payloadLen));
      }

      // SOF0 / SOF1 / SOF2
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        bitDepth = bytes[segStart];
        height = view.getUint16(segStart + 1, false);
        width = view.getUint16(segStart + 3, false);
        const comps = bytes[segStart + 5];
        colorModel = comps === 4 ? 'CMYK' : comps === 1 ? 'Grayscale' : 'RGB';
      }

      offset += segLen;
    }

    if (iccChunks.length > 0) {
      hasEmbeddedIcc = true;
      iccChunks.sort((a, b) => a.seq - b.seq);
      const totalLen = iccChunks.reduce((acc, c) => acc + c.data.length, 0);
      const merged = new Uint8Array(totalLen);
      let pos = 0;
      for (const c of iccChunks) {
        merged.set(c.data, pos);
        pos += c.data.length;
      }
      const parsed = parseIccProfileBytes(merged);
      iccProfileName = parsed.description || `ICC Profile (${parsed.colorSpace})`;
      iccColorSpace = parsed.colorSpace;
      if (parsed.colorSpace === 'CMYK') colorModel = 'CMYK';
    }
  }
  // 2. PNG
  else if (
    bytes.length > 24 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    format = 'PNG';
    let offset = 8;
    while (offset + 12 <= bytes.length) {
      const len = view.getUint32(offset, false);
      const type = readAscii(bytes, offset + 4, 4);
      const dataStart = offset + 8;
      if (dataStart + len > bytes.length) break;

      if (type === 'IHDR' && len >= 10) {
        width = view.getUint32(dataStart, false);
        height = view.getUint32(dataStart + 4, false);
        bitDepth = bytes[dataStart + 8];
        const ct = bytes[dataStart + 9];
        colorModel = ct === 0 || ct === 4 ? 'Grayscale' : 'RGB';
      } else if (type === 'sRGB') {
        pngSrgbChunk = true;
      } else if (type === 'iCCP') {
        hasEmbeddedIcc = true;
        const chunkName = readAscii(bytes, dataStart, Math.min(80, len));
        let nullPos = dataStart;
        while (nullPos < dataStart + len && bytes[nullPos] !== 0) nullPos++;
        const compressed = bytes.subarray(nullPos + 2, dataStart + len);
        const decompressed = await decompressZlib(compressed);
        if (decompressed) {
          const parsed = parseIccProfileBytes(decompressed);
          iccProfileName = parsed.description || chunkName || 'PNG Embedded ICC';
          iccColorSpace = parsed.colorSpace;
        } else {
          iccProfileName = chunkName || 'PNG Embedded ICC';
        }
      } else if (type === 'IEND') {
        break;
      }

      offset = dataStart + len + 4;
    }
  }
  // 3. WebP
  else if (
    bytes.length > 16 &&
    readAscii(bytes, 0, 4) === 'RIFF' &&
    readAscii(bytes, 8, 4) === 'WEBP'
  ) {
    format = 'WebP';
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const fourCC = readAscii(bytes, offset, 4);
      const size = view.getUint32(offset + 4, true);
      const dataStart = offset + 8;
      if (dataStart + size > bytes.length) break;

      if (fourCC === 'VP8X' && size >= 10) {
        width = 1 + (bytes[dataStart + 4] | (bytes[dataStart + 5] << 8) | (bytes[dataStart + 6] << 16));
        height = 1 + (bytes[dataStart + 7] | (bytes[dataStart + 8] << 8) | (bytes[dataStart + 9] << 16));
      } else if (fourCC === 'ICCP') {
        hasEmbeddedIcc = true;
        const parsed = parseIccProfileBytes(bytes.subarray(dataStart, dataStart + size));
        iccProfileName = parsed.description || 'WebP Embedded ICC';
        iccColorSpace = parsed.colorSpace;
      }

      offset = dataStart + size + (size % 2);
    }
  }

  // Classify verdict
  const pLower = (iccProfileName || '').toLowerCase();
  const isSrgbProfile =
    pLower.includes('srgb') ||
    pLower.includes('iec61966') ||
    pLower.includes('rec.709') ||
    pLower.includes('bt.709') ||
    (!hasEmbeddedIcc && pngSrgbChunk);

  const isDisplayP3 = pLower.includes('p3');
  const isAdobeOrProPhoto =
    pLower.includes('adobe') ||
    pLower.includes('prophoto') ||
    pLower.includes('romm') ||
    pLower.includes('wide') ||
    exifColorSpace === 'Uncalibrated / Adobe RGB (EXIF Tag)';

  if (colorModel === 'CMYK') {
    return {
      fileName: file.name,
      fileSizeKB,
      format,
      width,
      height,
      bitDepth,
      colorModel,
      hasEmbeddedIcc,
      iccProfileName,
      iccColorSpace,
      exifColorSpace,
      pngSrgbChunk,
      status: 'danger-untagged-or-cmyk',
      headline: 'CẢNH BÁO ĐỎ: File ảnh đang ở hệ màu in ấn CMYK!',
      explanation:
        'Các trình duyệt, ứng dụng chat (Zalo, Messenger) và mạng xã hội hiển thị rất sai lệch hoặc đảo ngược tương phản khi gặp file JPEG hệ CMYK.',
      fixGuide:
        'Mở trong Photoshop > Edit > Convert to Profile... > Destination Space chọn sRGB IEC61966-2.1 > Lưu JPEG kèm tích chọn Embed Color Profile.',
    };
  }

  if (isSrgbProfile) {
    return {
      fileName: file.name,
      fileSizeKB,
      format,
      width,
      height,
      bitDepth,
      colorModel,
      hasEmbeddedIcc: hasEmbeddedIcc || pngSrgbChunk,
      iccProfileName: iccProfileName || (pngSrgbChunk ? 'PNG Standard sRGB Chunk' : 'sRGB'),
      iccColorSpace,
      exifColorSpace,
      pngSrgbChunk,
      status: 'safe-srgb',
      headline: 'CHUẨN XÁC (sRGB + Đã nhúng Profile) — An toàn tuyệt đối cho Web & MXH!',
      explanation: `File đã nhúng từ điển màu "${
        iccProfileName || 'sRGB'
      }". Mọi trình duyệt, Facebook, Zalo, điện thoại iOS/Android đều giải mã đồng nhất, hạn chế tối đa sai lệch skintone.`,
      fixGuide: 'Không cần chỉnh sửa thêm — file đã đạt chuẩn xuất bản trực tuyến.',
    };
  }

  if (hasEmbeddedIcc && isDisplayP3) {
    return {
      fileName: file.name,
      fileSizeKB,
      format,
      width,
      height,
      bitDepth,
      colorModel,
      hasEmbeddedIcc,
      iccProfileName,
      iccColorSpace,
      exifColorSpace,
      pngSrgbChunk,
      status: 'warning-wide',
      headline: `DẢI MÀU RỘNG APPLE / ĐIỆN ẢNH (${iccProfileName})`,
      explanation:
        'Ảnh hiển thị tươi tắn trên iPhone, MacBook và trình duyệt hiện đại có CMS, nhưng nếu gửi qua ứng dụng Windows cũ "mù màu" (bỏ qua ICC Profile) thì màu sẽ bị xỉn/nhạt đi khoảng 15–20%.',
      fixGuide:
        'Nếu gửi cho khách dùng đa thiết bị hoặc đăng các nền tảng nén mạnh, nên Export As > Tích cả "Convert to sRGB" và "Embed Color Profile".',
    };
  }

  if (hasEmbeddedIcc && isAdobeOrProPhoto) {
    return {
      fileName: file.name,
      fileSizeKB,
      format,
      width,
      height,
      bitDepth,
      colorModel,
      hasEmbeddedIcc,
      iccProfileName,
      iccColorSpace,
      exifColorSpace,
      pngSrgbChunk,
      status: 'danger-untagged-or-cmyk',
      headline: `NGUY CƠ SAI MÀU CAO TRÊN MXH: Ảnh đang ở "${iccProfileName}"!`,
      explanation:
        'Không gian Adobe RGB / ProPhoto RGB chỉ dành cho lưu trữ hậu kỳ và chế bản In ấn. Nếu gửi trực tiếp file này qua Zalo / app không đọc ICC hoặc các web tự cắt thẻ Profile, màu ảnh sẽ bị xám xịt, tái nhợt nghiêm trọng!',
      fixGuide:
        'Trong Photoshop: Vào Edit > Convert to Profile > Chọn sRGB IEC61966-2.1 (hoặc trong Export As tích chọn Convert to sRGB + Embed Color Profile).',
    };
  }

  if (hasEmbeddedIcc) {
    return {
      fileName: file.name,
      fileSizeKB,
      format,
      width,
      height,
      bitDepth,
      colorModel,
      hasEmbeddedIcc,
      iccProfileName,
      iccColorSpace,
      exifColorSpace,
      pngSrgbChunk,
      status: 'warning-wide',
      headline: `Đang nhúng Profile tùy chỉnh: "${iccProfileName}"`,
      explanation:
        'File có nhúng ICC Profile riêng (ví dụ ICC màn hình hoặc máy in). Lưu ý: Không bao giờ nhúng ICC Profile của màn hình vào file ảnh xuất cho khách!',
      fixGuide:
        'Hãy Convert file về chuẩn quốc tế sRGB IEC61966-2.1 trước khi xuất ảnh giao khách.',
    };
  }

  // Untagged (No Embedded ICC Profile)
  return {
    fileName: file.name,
    fileSizeKB,
    format,
    width,
    height,
    bitDepth,
    colorModel,
    hasEmbeddedIcc: false,
    iccProfileName: null,
    iccColorSpace,
    exifColorSpace,
    pngSrgbChunk,
    status: exifColorSpace === 'sRGB (EXIF Tag)' ? 'warning-wide' : 'danger-untagged-or-cmyk',
    headline:
      exifColorSpace === 'sRGB (EXIF Tag)'
        ? 'THIẾU ICC PROFILE NHÚNG (Chỉ có thẻ EXIF sRGB sơ bộ)'
        : 'CẢNH BÁO: Ảnh "Mồ Côi" — Không nhúng bất kỳ ICC Profile nào (Untagged)!',
    explanation:
      'File chỉ chứa các con số RGB thô mà không đính kèm "từ điển" ICC Profile. Khi mở trên màn hình dải màu rộng (MacBook P3, màn Nano IPS/OLED), màu da rất dễ bị rợ đỏ/cháy bão hòa hoặc mỗi app hiển thị một kiểu!',
    fixGuide:
      'Khi xuất ảnh trong Photoshop / Lightroom, luôn bắt buộc tích chọn ô "Embed Color Profile: sRGB IEC61966-2.1".',
  };
}
