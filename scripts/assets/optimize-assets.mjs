#!/usr/bin/env node
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { extname, resolve, basename, join } from 'node:path';
import { promisify } from 'node:util';
import { NodeIO } from '@gltf-transform/core';

const execFileAsync = promisify(execFile);
const config = JSON.parse(await readFile(new URL('./optimization-config.json', import.meta.url), 'utf8'));

function usage() {
  console.error('Usage: npm run assets:optimize -- <input.glb|input.gltf> <output-dir> [player|traffic|distant]');
  console.error('       npm run assets:validate -- <model.glb|model.gltf> [player|traffic|distant]');
}
function fail(message) { throw new Error(`[assets] ${message}`); }
function profileFor(name) {
  const profile = config.profiles[name];
  if (!profile) fail(`unknown profile "${name}"; expected ${Object.keys(config.profiles).join(', ')}`);
  return { ...config.defaults, ...profile };
}
function trianglesInDocument(document) {
  let triangles = 0;
  for (const mesh of document.getRoot().listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const indices = primitive.getIndices();
      const positions = primitive.getAttribute('POSITION');
      triangles += Math.floor((indices?.getCount() ?? positions?.getCount() ?? 0) / 3);
    }
  }
  return triangles;
}
function textureSizes(document) {
  return document.getRoot().listTextures().map((texture) => {
    const size = texture.getSize();
    return { name: texture.getName() || 'unnamed', width: size?.[0] ?? 0, height: size?.[1] ?? 0 };
  });
}
async function inspectModel(file, profileName) {
  const profile = profileFor(profileName);
  const document = await new NodeIO().read(resolve(file));
  const triangles = trianglesInDocument(document);
  const textures = textureSizes(document);
  const oversizedTextures = textures.filter(({ width, height }) => width > profile.textureMaxSize || height > profile.textureMaxSize);
  const report = { file: resolve(file), profile: profileName, triangles, maxTriangles: profile.maxTriangles, textures, textureMaxSize: profile.textureMaxSize, valid: triangles <= profile.maxTriangles && oversizedTextures.length === 0, oversizedTextures };
  if (!report.valid) {
    const textureMessage = oversizedTextures.length ? `; oversized textures: ${oversizedTextures.map((t) => `${t.name}=${t.width}x${t.height}`).join(', ')}` : '';
    fail(`${basename(file)} violates ${profileName} limits: ${triangles}/${profile.maxTriangles} triangles${textureMessage}`);
  }
  return report;
}
async function runTransform(args) {
  await execFileAsync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['--no-install', 'gltf-transform', ...args], { windowsHide: true, maxBuffer: 10 * 1024 * 1024 });
}
async function optimize(input, outputDir, profileName) {
  const profile = profileFor(profileName);
  const source = resolve(input);
  if (!['.glb', '.gltf'].includes(extname(source).toLowerCase())) fail('input must be a .glb or .gltf file');
  const outputRoot = resolve(outputDir);
  await mkdir(outputRoot, { recursive: true });
  const sourceTriangles = trianglesInDocument(await new NodeIO().read(source));
  const requestedRatio = sourceTriangles > profile.maxTriangles ? Math.max(0.01, Math.min(1, (profile.maxTriangles / sourceTriangles) * 0.9)) : 1;
  const stem = basename(source, extname(source));
  const hero = join(outputRoot, `${stem}.${profileName}.hero.glb`);
  await runTransform(['optimize', source, hero, '--compress', profile.compression, '--texture-compress', profile.textureCompression, '--texture-size', String(profile.textureMaxSize), '--simplify-ratio', String(requestedRatio)]);
  const artifacts = [hero];
  for (let index = 1; index < profile.lodRatios.length; index += 1) {
    const output = join(outputRoot, `${stem}.${profileName}.${profile.lodNames[index]}.glb`);
    await runTransform(['simplify', hero, output, '--ratio', String(profile.lodRatios[index]), '--error', '0.001', '--lock-border', 'true']);
    await runTransform(['optimize', output, output, '--compress', profile.compression, '--texture-compress', profile.textureCompression, '--texture-size', String(profile.textureMaxSize), '--simplify', 'false']);
    artifacts.push(output);
  }
  const reports = [];
  for (const artifact of artifacts) reports.push(await inspectModel(artifact, profileName));
  const reportPath = join(outputRoot, `${stem}.${profileName}.optimization-report.json`);
  await writeFile(reportPath, `${JSON.stringify({ input: source, profile: profileName, sourceTriangles, artifacts: reports }, null, 2)}\n`);
  console.log(JSON.stringify({ profile: profileName, artifacts: reports, report: reportPath }, null, 2));
}

const [, , command, ...args] = process.argv;
try {
  if (command === '--validate-only') {
    const [file, profile = 'player'] = args;
    if (!file) { usage(); process.exitCode = 2; } else console.log(JSON.stringify(await inspectModel(file, profile), null, 2));
  } else {
    const [input, outputDir, profile = 'player'] = [command, ...args];
    if (!input || !outputDir) { usage(); process.exitCode = 2; } else await optimize(input, outputDir, profile);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
