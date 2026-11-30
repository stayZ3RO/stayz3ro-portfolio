import { useRef } from 'react';
import LabFigure from './LabFigure';
import Reveal from './Reveal';
import SecHead from './SecHead';
import { LAB, EDGE, NODE_CARDS, FLEET } from './data';
import { REDUCED } from './env';
import { LIVE } from './status';

function cardHot(apiRef, id, on) {
  if (apiRef.current.setHot) apiRef.current.setHot(id, on);
}

export default function Lab() {
  const sectionRef = useRef(null);
  const apiRef = useRef({});

  return (
    <section id="lab" ref={sectionRef}>
      <SecHead
        name="The Lab"
        extra={<span className="live-tag"><span className={LIVE ? 'pulse' : 'dot'}></span>RUNNING</span>}
      />
      <Reveal><p className="lab-sub">// MY INFRASTRUCTURE, RUNNING RIGHT NOW</p></Reveal>
      <Reveal>
        <p className="lab-copy">
          <strong>Three nodes, {LAB.reduce((total, node) => total + node.ramGB, 0)} gigs of RAM, one Tailscale mesh, and a VPS holding the public edge.</strong>{' '}
          This is where I learn how systems work before I touch them at work. Everything here is real
          and running, and the builds are written up in the field notes. Hover or tap a node card to find it on the map.
        </p>
      </Reveal>
      <Reveal as="figure" className="lab-fig" aria-label="Homelab topology map">
        <div className="cap">
          <span>fig. 1 · the infrastructure, as it runs</span>
          <span className="live-mini"><span className={LIVE ? 'pulse' : 'dot'}></span>FULL MAP</span>
        </div>
        <LabFigure sectionRef={sectionRef} apiRef={apiRef} />
        <div className="lab-legend">DNS · monitoring · Tailscale run across the cluster · tailnet and public edge at the rim</div>
      </Reveal>
      <div className="node-cards">
        {NODE_CARDS.map((n, i) => (
          <Reveal
            as="button"
            key={n.id}
            className="node-card"
            data-node={n.id}
            delay={REDUCED ? undefined : (i % 3) * 90}
            onMouseEnter={() => cardHot(apiRef, n.id, true)}
            onMouseLeave={() => cardHot(apiRef, n.id, false)}
            onFocus={() => cardHot(apiRef, n.id, true)}
            onBlur={() => cardHot(apiRef, n.id, false)}
          >
            <div className="nc-id">
              {n.label || n.id} {n.role && <span className="nc-role">{n.role}</span>}
            </div>
            <div className="nc-spec">{n.spec}</div>
            <div className="nc-svcs">
              {n.svcs.map((s) => (
                <span className="nc-svc" key={s}>{s}</span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
      <div className="edge-cards">
        <Reveal
          as="button"
          className="edge-card"
          data-node={EDGE.id}
          onMouseEnter={() => cardHot(apiRef, EDGE.id, true)}
          onMouseLeave={() => cardHot(apiRef, EDGE.id, false)}
          onFocus={() => cardHot(apiRef, EDGE.id, true)}
          onBlur={() => cardHot(apiRef, EDGE.id, false)}
        >
          <div className="ec-id">{EDGE.id} <span className="nc-role">{EDGE.role}</span></div>
          <div className="ec-spec">{EDGE.hardware} · {EDGE.services[0].display} · {EDGE.services.slice(1).map(service => service.display).join(', ')}</div>
        </Reveal>
        <Reveal className="edge-card">
          <div className="ec-id">tailnet</div>
          <div className="ec-spec">phone · gaming PC · Mac mini · laptop, via the subnet routers</div>
        </Reveal>
        <Reveal className="edge-card">
          <div className="ec-id">retired pis</div>
          <div className="ec-spec">two Raspberry Pis · cold standby, no production role</div>
        </Reveal>
      </div>
      <Reveal className="manifest-wrap" aria-label="Fleet manifest">
        <p className="manifest-kicker">FLEET MANIFEST · DOCUMENTED STATE</p>
        <table className="manifest">
          <thead>
            <tr><th scope="col">service</th><th scope="col">host</th><th scope="col">purpose</th></tr>
          </thead>
          <tbody>
            {FLEET.map(([svc, host, hostLabel, why]) => (
              <tr key={svc}
                onMouseEnter={() => cardHot(apiRef, host, true)}
                onMouseLeave={() => cardHot(apiRef, host, false)}>
                <td className="svc">{svc}</td>
                <td className="host">{hostLabel}</td>
                <td className="why">{why}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    </section>
  );
}
