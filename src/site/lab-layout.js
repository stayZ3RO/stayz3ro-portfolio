import { LAB, EDGE } from './data.js';

function inventoryNode(geometry) {
  if (geometry.id === EDGE.id) {
    return { ...geometry, sub: EDGE.hardware + ' · public edge',
      tip: EDGE.services.map(service => service.display).join(' · ') };
  }
  const node = LAB.find(node => node.id === geometry.id);
  return { ...geometry, label: node.label,
    sub: `${node.hardware} · ${node.ramGB}GB${node.figureRamSuffix ?? ' RAM'}`,
    tip: node.figureTip ?? node.services.map(service => service.card ?? service.name).join(' · ') };
}

export function labDesktopLayout() {
  return {
    nodes: [
      { id: 'node1', x: 260, y: 195, R: 30, fs: 15, ldy: 56 },
      { id: 'node2', x: 440, y: 85, R: 30, fs: 15, ldy: 56 },
      { id: 'node3', x: 620, y: 195, R: 30, fs: 15, ldy: 56 },
      { id: 'vps-edge', x: 695, y: 52, R: 24, fs: 13, ldy: 50, kind: 'vps' },
    ].map(inventoryNode),
    mesh: [[0, 1], [1, 2], [0, 2]],
    edgeLinks: [{ a: 3, b: 2, pkts: 2, speed: 0.00011 }],
    halo: { cx: 110, cy: 236, rx: 70, ry: 62, tag: 'tailnet', tagX: 110, tagY: 314 },
    devices: [
      { label: 'phone', x: 85, y: 210 }, { label: 'laptop', x: 135, y: 210 },
      { label: 'mac-mini', x: 68, y: 262 }, { label: 'gaming-pc', x: 152, y: 262 },
    ],
    deviceUplink: { x: 260, y: 195 },
    haloUplink: { x: 260, y: 195, R: 30 },
    sensors: [
      { label: 'rpi-1', x: 250, y: 318, link: 0 },
      { label: 'rpi-2', x: 550, y: 318, link: 2 },
    ],
  };
}

export function labMobileLayout() {
  return {
    nodes: [
      { id: 'node1', x: 66, y: 84, R: 26, fs: 12.5, ldy: -44 },
      { id: 'node2', x: 180, y: 84, R: 26, fs: 12.5, ldy: -44 },
      { id: 'node3', x: 294, y: 84, R: 26, fs: 12.5, ldy: -44 },
      { id: 'vps-edge', x: 66, y: 200, R: 22, fs: 12, ldy: 44, kind: 'vps' },
    ].map(inventoryNode),
    mesh: [[0, 1], [1, 2], [0, 2]],
    edgeLinks: [{ a: 3, b: 0, pkts: 2, speed: 0.00011 }],
    tailnetBox: { x: 120, y: 150, w: 230, h: 100, tag: 'tailnet' },
    devices: [
      { label: 'phone', x: 175, y: 180 }, { label: 'laptop', x: 285, y: 180 },
      { label: 'mac-mini', x: 175, y: 218 }, { label: 'gaming-pc', x: 285, y: 218 },
    ],
    boxUplink: { x: 180, y: 110 },
    sensors: [
      { label: 'rpi-1', x: 175, y: 300 },
      { label: 'rpi-2', x: 285, y: 300 },
    ],
  };
}
