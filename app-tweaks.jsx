/* ============================================================
   Tweaks panel for Collate & Create portfolio
   Drives data-attributes on <html> which CSS variables react to.
   ============================================================ */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "variant": "b",
  "accent": "pink",
  "serif": "fraunces",
  "density": "standard"
}/*EDITMODE-END*/;

const VARIANT_OPTIONS = [
  { value: 'a', label: 'Quarterly',  swatch:'#F3F4F6', ink:'#0A3B47', dot:'#FB5574', serif:true },
  { value: 'b', label: 'Studio Dark', swatch:'#0A3B47', ink:'#F3F4F6', dot:'#FB5574', serif:true },
  { value: 'c', label: 'Linear',     swatch:'#FFFFFF', ink:'#0f0f14', dot:'#5e6ad2', serif:false },
  { value: 'd', label: 'Vercel',     swatch:'#FFFFFF', ink:'#000000', dot:'#000000', serif:false },
];
const ACCENT_SWATCHES = {
  pink:   '#FB5574',
  orange: '#FBA958',
  teal:   '#96BDC6',
  ink:    '#0A3B47',
};
const ACCENT_RING = '0 0 0 3px rgba(251,85,116,.22)';

function TweaksApp(){
  const [t, setTweak] = window.useTweaks(TWEAK_DEFAULTS);

  // Mirror tweaks → <html data-*>
  React.useEffect(()=>{
    const r = document.documentElement;
    r.setAttribute('data-variant', t.variant);
    r.setAttribute('data-accent', t.accent);
    r.setAttribute('data-font', t.serif);
    r.setAttribute('data-density', t.density);
  }, [t.variant, t.accent, t.serif, t.density]);

  const { TweaksPanel, TweakSection, TweakRadio, TweakSelect } = window;
  const isBrand = t.variant === 'a' || t.variant === 'b';
  const systemNote = {
    c: 'Linear · Inter, single purple accent — locked',
    d: 'Vercel · Geist, grayscale (black accent) — locked',
  }[t.variant];

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Design direction" />
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:4}}>
        {VARIANT_OPTIONS.map(o => {
          const active = t.variant === o.value;
          return (
            <button key={o.value}
              onClick={()=>setTweak('variant', o.value)}
              style={{
                cursor:'pointer', textAlign:'left', padding:10, borderRadius:8,
                border: active ? '1.5px solid #0A3B47' : '1px solid rgba(0,0,0,.12)',
                background: o.swatch,
                color: o.ink,
                position:'relative', overflow:'hidden',
                boxShadow: active ? ACCENT_RING : 'none',
                transition:'box-shadow .2s, border-color .2s',
              }}>
              <div style={{
                fontFamily: o.serif ? 'Fraunces, Georgia, serif' : 'Inter Tight, system-ui, sans-serif',
                fontSize:20, lineHeight:1, fontWeight:600, letterSpacing:'-.02em',
              }}>Aa</div>
              <div style={{fontSize:10, marginTop:6, letterSpacing:'.16em', textTransform:'uppercase',
                fontFamily:'ui-monospace, SFMono-Regular, Menlo, monospace',
                opacity:.8}}>{o.label}</div>
              <div style={{
                position:'absolute', right:8, top:8, width:8, height:8, borderRadius:'50%',
                background: active ? o.dot : 'transparent',
                border: active ? 'none' : '1px solid currentColor', opacity: active ? 1 : .35,
              }}/>
            </button>
          );
        })}
      </div>

      {systemNote && (
        <div style={{
          fontFamily:'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize:10, lineHeight:1.5, marginTop:12, padding:'9px 11px', borderRadius:6,
          background:'rgba(94,106,210,.08)', color:'#3f3f46',
          letterSpacing:'.04em',
        }}>{systemNote}</div>
      )}

      {isBrand && <>
        <TweakSection label="Accent" />
        <div style={{display:'flex', gap:10, marginTop:6}}>
          {Object.entries(ACCENT_SWATCHES).map(([k,c]) => {
            const active = t.accent === k;
            return (
              <button key={k}
                onClick={()=>setTweak('accent', k)}
                title={k}
                style={{
                  width:32, height:32, borderRadius:'50%', background:c, cursor:'pointer',
                  border: active ? '2px solid #0A3B47' : '1px solid rgba(10,59,71,.18)',
                  boxShadow: active ? ACCENT_RING : 'none',
                  outline:'none', padding:0, transition:'box-shadow .2s, transform .2s',
                  transform: active ? 'scale(1.06)' : 'scale(1)',
                }}/>
            );
          })}
        </div>

        <TweakSection label="Display serif" />
        <TweakRadio value={t.serif}
          options={[
            {value:'fraunces', label:'Fraunces'},
            {value:'playfair', label:'Playfair'},
            {value:'dmserif',  label:'DM Serif'},
          ]}
          onChange={(v)=>setTweak('serif', v)} />
      </>}

      <TweakSection label="Density" />
      <TweakRadio value={t.density}
        options={[
          {value:'airy',     label:'Airy'},
          {value:'standard', label:'Standard'},
          {value:'compact',  label:'Compact'},
        ]}
        onChange={(v)=>setTweak('density', v)} />
    </TweaksPanel>
  );
}

const root = ReactDOM.createRoot(document.getElementById('tweaks-root'));
root.render(<TweaksApp />);
