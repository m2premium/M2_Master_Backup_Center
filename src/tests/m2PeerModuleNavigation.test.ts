// src/tests/m2PeerModuleNavigation.test.ts
import assert from 'node:assert/strict';
import { m2PeerModuleBridgeService } from '../services/m2PeerModuleBridgeService';

export function runPeerNavigationTests(): { passed: number; failed: number; details: string[] } {
  const details: string[] = [];
  let passed = 0;
  let failed = 0;

  const check = (name: string, fn: () => void) => {
    try {
      fn();
      passed++;
      details.push(`PASS: ${name}`);
    } catch (err: any) {
      failed++;
      details.push(`FAIL: ${name} -> ${err?.message || err}`);
    }
  };

  check('Connected peers exist between Alpha, Knowledge, Neural Intelligence, Workflow, Crashed Centre (and exclude deleted Browser)', () => {
    const alphaPeers = m2PeerModuleBridgeService.getConnectedPeers('m2-alpha').map((p) => p.targetTab);
    assert.ok(alphaPeers.includes('m2-knowledge'));
    assert.ok(alphaPeers.includes('m2-neural-intelligence'));
    assert.ok(alphaPeers.includes('m2-workflow-engine'));
    assert.ok(alphaPeers.includes('crashed-centre'));
    assert.ok(!alphaPeers.includes('m2-browser'));
  });

  check('Child Tracker, Child Control Panel, App Identity, and Global Communication are directly connected', () => {
    const trackerPeers = m2PeerModuleBridgeService.getConnectedPeers('m2-module').map((p) => p.targetTab);
    assert.ok(trackerPeers.includes('m2-child-control-panel'));
    assert.ok(trackerPeers.includes('app-identity'));
    assert.ok(trackerPeers.includes('global-communication'));

    const ccpPeers = m2PeerModuleBridgeService.getConnectedPeers('m2-child-control-panel').map((p) => p.targetTab);
    assert.ok(ccpPeers.includes('m2-module'));
    assert.ok(!ccpPeers.includes('manual-development'));
  });

  check('Bidirectional direct peer jump, return to previous peer, and forward toggle back work without M2GlobalModuleHeader', () => {
    m2PeerModuleBridgeService.clearPeerHistory();
    let currentTab = 'm2-module';
    const navFn = (tab: string) => {
      currentTab = tab;
    };

    const dest = m2PeerModuleBridgeService.jumpToPeer(currentTab, 'm2-child-control-panel', 'Child Fleet', navFn);
    assert.equal(dest, 'm2-child-control-panel');
    assert.equal(currentTab, 'm2-child-control-panel');

    const hop1 = m2PeerModuleBridgeService.getHopState(currentTab);
    assert.equal(hop1.previousPeer?.tab, 'm2-module');

    const ret = m2PeerModuleBridgeService.returnToPreviousPeer(currentTab, navFn);
    assert.equal(ret, 'm2-module');
    assert.equal(currentTab, 'm2-module');

    const hop2 = m2PeerModuleBridgeService.getHopState(currentTab);
    assert.equal(hop2.forwardPeer?.tab, 'm2-child-control-panel');

    const fwd = m2PeerModuleBridgeService.goForwardPeer(currentTab, navFn);
    assert.equal(fwd, 'm2-child-control-panel');
    assert.equal(currentTab, 'm2-child-control-panel');
  });

  return { passed, failed, details };
}

if (typeof process !== 'undefined' && process.argv[1]?.includes('m2PeerModuleNavigation.test.ts')) {
  const res = runPeerNavigationTests();
  console.log(res.details.join('\n'));
  if (res.failed > 0) process.exit(1);
}
