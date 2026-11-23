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
      { id: 'node1', label: 'node a', x: 260, y: 195, R: 30, fs: 15, ldy: 56, sub: 'OptiPlex 7060 Micro · i5-8500T · 32GB RAM',
        tip: 'DNS · tailscale router' },
      { id: 'node2', label: 'node b', x: 440, y: 85, R: 30, fs: 15, ldy: 56, sub: 'OptiPlex 3070 Micro · 32GB RAM',
        tip: 'DNS secondary · tailscale router · container host · monitoring · remote access' },
      { id: 'node3', label: 'node c', x: 620, y: 195, R: 30, fs: 15, ldy: 56, sub: 'EliteDesk 800 G3 DM · i5-6500T · 16GB · PBS host',
        tip: 'Backup server · Proxmox Backup Server' },
      { id: 'vps-edge', x: 695, y: 52, R: 24, fs: 13, ldy: 50, kind: 'vps', sub: 'Netcup VPS · public edge',
        tip: 'Caddy + HTTPS · blog · Uptime Kuma' },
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
      { id: 'node1', label: 'node a', x: 66, y: 84, R: 26, fs: 12.5, ldy: -44, sub: 'OptiPlex 7060 Micro · i5-8500T · 32GB RAM',
        tip: 'DNS · tailscale router' },
      { id: 'node2', label: 'node b', x: 180, y: 84, R: 26, fs: 12.5, ldy: -44, sub: 'OptiPlex 3070 Micro · 32GB RAM',
        tip: 'DNS secondary · tailscale router · container host · monitoring · remote access' },
      { id: 'node3', label: 'node c', x: 294, y: 84, R: 26, fs: 12.5, ldy: -44, sub: 'EliteDesk 800 G3 DM · i5-6500T · 16GB · PBS host',
        tip: 'Backup server · Proxmox Backup Server' },
      { id: 'vps-edge', x: 66, y: 200, R: 22, fs: 12, ldy: 44, kind: 'vps', sub: 'Netcup VPS · public edge',
        tip: 'Caddy + HTTPS · blog · Uptime Kuma' },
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
