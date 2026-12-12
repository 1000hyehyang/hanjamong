import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const mascot = "public/web-app-manifest-512x512.png";
const wordmark = await sharp("public/hanjamong-logo.svg").trim().png().toBuffer();
const androidRes = "android/app/generated/res";
const iosCatalog = "ios/App/App/Assets.xcassets";
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

// Android dimensions in dp. The full adaptive layer is 108dp, its visible mask is 72dp.
const legacySize = 48;
const adaptiveSize = 108;
const mascotSize = 80;
const initialHeight = 50;
const splashSize = 288;
const logoWidth = 168;

async function centered(source, size, dimensions) {
  const input = await sharp(source).resize(dimensions).png().toBuffer();
  const canvas = { width: size, height: size, channels: 4, background: "transparent" };
  return sharp({ create: canvas }).composite([{ input }]).png().toBuffer();
}

// Locate the gap between the first and second letters in the transparent wordmark.
async function firstLetter(source) {
  const { data, info: { width, height } } = await sharp(source)
    .extractChannel("alpha").raw().toBuffer({ resolveWithObject: true });
  const columns = new Uint8Array(width);
  for (let i = 0; i < data.length; i++) {
    if (data[i]) columns[i % width] = 1;
  }
  const start = columns.indexOf(1);
  const end = columns.indexOf(0, start);
  if (start < 0 || end <= start || !columns.includes(1, end)) {
    throw new Error("Cannot isolate the first letter of the wordmark");
  }
  const letter = await sharp(source).extract({ left: start, top: 0, width: end - start, height })
    .png().toBuffer();
  return sharp(letter).trim().png().toBuffer();
}

async function splash(scale) {
  const png = await centered(wordmark, splashSize * scale, { width: logoWidth * scale });
  const { info } = await sharp(png).trim().toBuffer({ resolveWithObject: true });
  // Android masks the outer third of the splash image.
  if (Math.hypot(info.width, info.height) >= splashSize * scale * 2 / 3) {
    throw new Error("Wordmark exceeds splash safe area");
  }
  return png;
}

async function legacyIcon(path, scale, radius) {
  const size = legacySize * scale;
  const mask = Buffer.from(`<svg width="${size}" height="${size}" viewBox="0 0 ${legacySize} ${legacySize}">
    <rect width="${legacySize}" height="${legacySize}" rx="${radius}"/>
  </svg>`);
  await sharp(mascot).resize(size).composite([{ input: mask, blend: "dest-in" }])
    .png().toFile(path);
}

async function androidAssets() {
  const initial = await firstLetter(wordmark);
  for (const [density, scale] of Object.entries(densities)) {
    const icons = `${androidRes}/mipmap-${density}`;
    const images = `${androidRes}/drawable-${density}`;
    await mkdir(icons, { recursive: true });
    await mkdir(images, { recursive: true });

    // Android 7 requires pre-shaped bitmaps. Newer launchers mask the layers themselves.
    await legacyIcon(`${icons}/ic_launcher.png`, scale, 10);
    await legacyIcon(`${icons}/ic_launcher_round.png`, scale, legacySize / 2);
    const layer = adaptiveSize * scale;
    const foreground = await centered(mascot, layer, { width: mascotSize * scale });
    const themed = await centered(initial, layer, { height: initialHeight * scale });
    await writeFile(`${icons}/ic_launcher_foreground.png`, foreground);
    await writeFile(`${icons}/ic_launcher_monochrome.png`, themed);
    await writeFile(`${images}/splash_logo.png`, await splash(scale));
  }
}

async function iosAssets() {
  for (const name of ["AppIcon.appiconset", "Splash.imageset"]) {
    const folder = `${iosCatalog}/${name}`;
    const { images } = JSON.parse(await readFile(`${folder}/Contents.json`, "utf8"));
    for (const { filename, size, scale } of images) {
      const path = `${folder}/${filename}`;
      if (size) {
        await sharp(mascot).resize(parseInt(size, 10)).flatten({ background: "white" })
          .removeAlpha().png().toFile(path);
      } else {
        await writeFile(path, await splash(parseInt(scale, 10)));
      }
    }
  }
}

// Capacitor runs the hook once per platform. Running the script directly builds both.
const platform = process.env.CAPACITOR_PLATFORM_NAME;
if (!platform || platform === "android") await androidAssets();
if (!platform || platform === "ios") await iosAssets();
