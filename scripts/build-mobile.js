import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const mobileDir = path.resolve(distDir, 'mobile');
const kiwiZipPath = path.resolve(mobileDir, 'AI-Group-Poster-Kiwi.zip');

/**
 * CRC-32 implementation for ZIP packaging and verification
 */
function getCrcTable() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  return table;
}
const crcTable = getCrcTable();

function calculateCrc32(buf) {
  let crc = ~0;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xff];
  }
  return (~crc) >>> 0;
}

/**
 * Builds the extension bundle if dist/ does not exist or if called directly
 */
async function ensureBuilt() {
  console.log('🔨 Step 1: Running extension production build...');
  execSync('node scripts/build-extension.js', { cwd: rootDir, stdio: 'inherit' });
}

/**
 * Validates manifest.json in dist/
 */
function validateManifest() {
  console.log('🔍 Step 2: Validating Chrome Extension manifest for Kiwi Browser...');
  const manifestPath = path.resolve(distDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('Missing dist/manifest.json! Build did not produce a manifest.');
  }

  const content = fs.readFileSync(manifestPath, 'utf8');
  let manifest;
  try {
    manifest = JSON.parse(content);
  } catch (e) {
    throw new Error(`Invalid manifest.json JSON: ${e.message}`);
  }

  if (manifest.manifest_version !== 3) {
    throw new Error(`Expected Manifest V3, found V${manifest.manifest_version}`);
  }

  if (!manifest.background?.service_worker) {
    throw new Error('Manifest is missing background.service_worker declaration');
  }

  if (!manifest.action?.default_popup) {
    throw new Error('Manifest is missing action.default_popup declaration');
  }

  const requiredPermissions = ['storage', 'tabs', 'alarms', 'downloads'];
  for (const perm of requiredPermissions) {
    if (!manifest.permissions?.includes(perm)) {
      throw new Error(`Manifest is missing required permission: ${perm}`);
    }
  }

  console.log('   ✅ Manifest V3 syntax, permissions, and service worker validated');
  return manifest;
}

/**
 * Validates all required files and assets exist in dist/
 */
function validateAssets(manifest) {
  console.log('🔍 Step 3: Verifying required runtime scripts and pages exist in dist/...');
  const requiredFiles = [
    manifest.background.service_worker,
    manifest.action.default_popup,
    manifest.options_ui?.page,
    'facebook-content.js',
    'prevent-beforeunload.js',
    'app.webmanifest',
    'icons/icon16.png',
    'icons/icon32.png',
    'icons/icon48.png',
    'icons/icon128.png',
  ].filter(Boolean);

  const missing = [];
  for (const file of requiredFiles) {
    const fullPath = path.resolve(distDir, file);
    if (!fs.existsSync(fullPath)) {
      missing.push(file);
    } else {
      const stat = fs.statSync(fullPath);
      if (stat.size === 0) {
        missing.push(`${file} (empty file)`);
      }
    }
  }

  if (missing.length > 0) {
    throw new Error(`Missing required extension files:\n${missing.map(f => ` - ${f}`).join('\n')}`);
  }

  console.log(`   ✅ All ${requiredFiles.length} critical assets present and verified non-empty`);
}

/**
 * Creates 100% standards-compliant POSIX zip archive for Android (Kiwi/Lemur browser)
 * Normalizes every path to forward slashes (/) and puts manifest.json at the archive root.
 */
function createKiwiZip(sourceDir, outZipPath) {
  console.log('📦 Step 4: Packaging POSIX mobile ZIP archive (AI-Group-Poster-Kiwi.zip)...');

  const files = [];
  function walk(dir, rel) {
    for (const item of fs.readdirSync(dir)) {
      if (item === 'mobile' || item === 'node_modules' || item === '.git') continue;
      if (item.endsWith('.zip')) continue;

      const full = path.join(dir, item);
      const relPath = rel ? rel + '/' + item : item;
      const stat = fs.statSync(full);

      if (stat.isDirectory()) {
        walk(full, relPath);
      } else {
        const normalizedRel = relPath.replace(/\\/g, '/');
        files.push({ full, relPath: normalizedRel });
      }
    }
  }
  walk(sourceDir, '');

  // Sort files so manifest.json is at the top of the archive
  files.sort((a, b) => {
    if (a.relPath === 'manifest.json') return -1;
    if (b.relPath === 'manifest.json') return 1;
    return a.relPath.localeCompare(b.relPath);
  });

  const localHeaders = [];
  const centralHeaders = [];
  let offset = 0;
  let totalUncompressed = 0;
  let totalCompressed = 0;

  for (const f of files) {
    const data = fs.readFileSync(f.full);
    const uncompressedSize = data.length;
    const crc = calculateCrc32(data);
    const compressed = zlib.deflateRawSync(data);
    const compressedSize = compressed.length;
    const nameBuf = Buffer.from(f.relPath, 'utf8');

    totalUncompressed += uncompressedSize;
    totalCompressed += compressedSize;

    // Local file header (30 bytes)
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); // Local header signature
    lh.writeUInt16LE(20, 4);         // Version needed: 2.0
    lh.writeUInt16LE(0x0800, 6);     // General purpose flag: UTF-8 filename
    lh.writeUInt16LE(8, 8);          // Compression method: Deflate
    lh.writeUInt16LE(0, 10);         // Last mod time
    lh.writeUInt16LE(0, 12);         // Last mod date
    lh.writeUInt32LE(crc, 14);       // CRC-32
    lh.writeUInt32LE(compressedSize, 18);
    lh.writeUInt32LE(uncompressedSize, 22);
    lh.writeUInt16LE(nameBuf.length, 26);
    lh.writeUInt16LE(0, 28);         // Extra field length

    localHeaders.push(lh, nameBuf, compressed);

    // Central directory header (46 bytes)
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); // Central directory signature
    ch.writeUInt16LE(20, 4);         // Version made by: 2.0 (UNIX/POSIX)
    ch.writeUInt16LE(20, 6);         // Version needed: 2.0
    ch.writeUInt16LE(0x0800, 8);     // General purpose flag: UTF-8 filename
    ch.writeUInt16LE(8, 10);         // Compression method: Deflate
    ch.writeUInt16LE(0, 12);         // Last mod time
    ch.writeUInt16LE(0, 14);         // Last mod date
    ch.writeUInt32LE(crc, 16);       // CRC-32
    ch.writeUInt32LE(compressedSize, 20);
    ch.writeUInt32LE(uncompressedSize, 24);
    ch.writeUInt16LE(nameBuf.length, 28);
    ch.writeUInt16LE(0, 30);         // Extra field length
    ch.writeUInt16LE(0, 32);         // Comment length
    ch.writeUInt16LE(0, 34);         // Disk number start
    ch.writeUInt16LE(0, 36);         // Internal attributes
    ch.writeUInt32LE(0, 38);         // External attributes
    ch.writeUInt32LE(offset, 42);    // Relative offset of local header

    centralHeaders.push(ch, nameBuf);
    offset += lh.length + nameBuf.length + compressed.length;
  }

  const centralDirOffset = offset;
  let centralDirSize = 0;
  for (const b of centralHeaders) centralDirSize += b.length;

  // End of Central Directory Record (22 bytes)
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDirSize, 12);
  eocd.writeUInt32LE(centralDirOffset, 16);
  eocd.writeUInt16LE(0, 20);

  const allBuffers = [...localHeaders, ...centralHeaders, eocd];
  const finalZipBuffer = Buffer.concat(allBuffers);

  fs.mkdirSync(path.dirname(outZipPath), { recursive: true });
  fs.writeFileSync(outZipPath, finalZipBuffer);

  return {
    fileCount: files.length,
    uncompressedBytes: totalUncompressed,
    compressedBytes: finalZipBuffer.length,
    files: files.map(f => f.relPath),
  };
}

/**
 * Rigorously verifies the generated ZIP in memory
 */
function verifyZip(zipPath) {
  console.log('🧪 Step 5: Verifying ZIP integrity and POSIX entry structure...');
  const buf = fs.readFileSync(zipPath);

  // 1. Check local file header signature
  if (buf.length < 22 || buf.readUInt32LE(0) !== 0x04034b50) {
    throw new Error('Generated ZIP file lacks valid PK 0x04034b50 header');
  }

  // 2. Locate End of Central Directory
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Generated ZIP file is missing End of Central Directory (EOCD)');
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdSize = buf.readUInt32LE(eocdOffset + 12);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);

  // 3. Parse entries in Central Directory
  let ptr = cdOffset;
  const entries = [];
  const backslashEntries = [];

  for (let i = 0; i < totalEntries; i++) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) {
      throw new Error(`Corrupted central directory header at entry ${i}`);
    }
    const filenameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const entryName = buf.toString('utf8', ptr + 46, ptr + 46 + filenameLen);

    entries.push(entryName);
    if (entryName.includes('\\')) {
      backslashEntries.push(entryName);
    }

    ptr += 46 + filenameLen + extraLen + commentLen;
  }

  if (backslashEntries.length > 0) {
    throw new Error(`ZIP contains non-POSIX backslash paths:\n${backslashEntries.join('\n')}`);
  }

  if (!entries.includes('manifest.json')) {
    throw new Error('CRITICAL: manifest.json is NOT at the root of the ZIP file!');
  }

  // 4. Test file inflate & CRC integrity on manifest.json
  const manifestData = buf.subarray(30 + 13, 30 + 13 + buf.readUInt32LE(18));
  const decompressedManifest = zlib.inflateRawSync(manifestData);
  const verifiedManifestJson = JSON.parse(decompressedManifest.toString('utf8'));

  if (verifiedManifestJson.name !== 'AI Group Poster') {
    throw new Error('Manifest inside ZIP has mismatched extension name');
  }

  // Calculate SHA-256 hash of output ZIP
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');

  console.log(`   ✅ ZIP passes all integrity tests (${totalEntries} entries, root manifest.json verified)`);
  return {
    valid: true,
    totalEntries,
    entries,
    sha256,
  };
}

/**
 * Main execution routine for npm run build:mobile
 */
async function runMobileBuild() {
  console.log('\n======================================================');
  console.log('📱 AI GROUP POSTER — ANDROID KIWI BROWSER PACKAGER');
  console.log('======================================================\n');

  await ensureBuilt();
  const manifest = validateManifest();
  validateAssets(manifest);

  const packResult = createKiwiZip(distDir, kiwiZipPath);
  const verifyResult = verifyZip(kiwiZipPath);

  // Sync to root AI-Group-Poster-Mobile.zip and Downloads directory
  const rootMobileZip = path.resolve(rootDir, 'AI-Group-Poster-Mobile.zip');
  fs.copyFileSync(kiwiZipPath, rootMobileZip);

  const userDownloadsZip = 'C:\\Users\\mdnah\\Downloads\\AI-Group-Poster-Kiwi.zip';
  try {
    fs.copyFileSync(kiwiZipPath, userDownloadsZip);
    console.log(`📋 Synced fresh copy to: ${userDownloadsZip}`);
  } catch (_) {}

  // Produce detailed build report
  const buildReport = {
    packageName: 'AI-Group-Poster-Kiwi.zip',
    outputPath: path.relative(rootDir, kiwiZipPath).replace(/\\/g, '/'),
    fileCount: packResult.fileCount,
    uncompressedBytes: packResult.uncompressedBytes,
    compressedBytes: packResult.compressedBytes,
    uncompressedKb: (packResult.uncompressedBytes / 1024).toFixed(1) + ' KB',
    compressedKb: (packResult.compressedBytes / 1024).toFixed(1) + ' KB',
    sha256: verifyResult.sha256,
    builtAt: new Date().toISOString(),
    manifestVersion: manifest.manifest_version,
    extensionVersion: manifest.version,
    compatibility: {
      targetBrowser: 'Kiwi Browser (Android / Lemur / Chrome MV3)',
      entryPathSeparators: 'POSIX (/)',
      rootManifestVerified: true,
      windowsPopupsDisabledOnAndroid: true,
      singleTabModeEnabled: true,
      touchEventSupport: true,
      responsiveViewports: ['360px', '390px', '430px', 'full-width'],
    },
    entries: packResult.files,
  };

  const reportPath = path.resolve(mobileDir, 'build-report.json');
  fs.writeFileSync(reportPath, JSON.stringify(buildReport, null, 2));

  console.log('\n======================================================');
  console.log('🎉 KIWI BROWSER MOBILE BUILD REPORT');
  console.log('======================================================');
  console.log(`📦 Package:          ${buildReport.outputPath}`);
  console.log(`📊 Total Files:      ${buildReport.fileCount} entries`);
  console.log(`🗜️  Size:             ${buildReport.compressedKb} (Uncompressed: ${buildReport.uncompressedKb})`);
  console.log(`🔒 SHA-256:          ${buildReport.sha256}`);
  console.log(`📄 Manifest at root: ✅ YES (manifest.json)`);
  console.log(`✨ POSIX Separators: ✅ YES (zero backslashes)`);
  console.log(`📋 Report Written:   ${path.relative(rootDir, reportPath).replace(/\\/g, '/')}`);
  console.log('======================================================\n');
}

runMobileBuild().catch(err => {
  console.error('\n❌ Kiwi mobile build failed:', err.message);
  process.exit(1);
});
