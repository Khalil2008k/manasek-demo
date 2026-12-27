// A live desert road. p goes from 0 (sunset, leaving Doha) through night (.5) to dawn (1).
const V = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`
const F = `precision highp float;
uniform vec2 R;uniform float T,P,Z;uniform vec2 M;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float cx(float z){return sin(z*.011)*9.+sin(z*.0043+1.)*16.;}
// dunes: soft bodies with a sharp crest, flat beside the road
float dune(vec2 p){float w=n(p*.018)*6.;float s=sin(p.x*.028+p.y*.011+w),a=1.05-sqrt(s*s+.006);float b=n(p*.045);return a*a*15.*n(p*.009+3.)+b*4.;}
float ht(vec2 p){float d=abs(p.x-cx(p.y));float k=smoothstep(6.,70.,d);return dune(p)*k-.25*smoothstep(3.7,6.,d);}
float hd(vec2 p){float d=abs(p.x-cx(p.y));return ht(p)+n(p*vec2(1.3,.5))*.12*smoothstep(4.,12.,d);}
vec3 k3(vec3 a,vec3 b,vec3 c,float p){return p<.5?mix(a,b,smoothstep(0.,.42,p)):mix(b,c,smoothstep(.6,1.,p));}
vec3 sky(vec3 d,float nt){
  float y=max(d.y,0.);
  vec3 hz=k3(vec3(1.,.56,.27),vec3(.07,.13,.2),vec3(.98,.8,.7),P),md=k3(vec3(.62,.36,.33),vec3(.03,.065,.12),vec3(.66,.74,.8),P),tp=k3(vec3(.07,.15,.24),vec3(.008,.02,.05),vec3(.32,.48,.6),P);
  vec3 c=mix(hz,md,smoothstep(0.,.2,y));c=mix(c,tp,smoothstep(.1,.62,y));
  // the sun going down ahead of the bus
  float s=max(dot(d,normalize(vec3(.12,.035-P*.25,1.))),0.);float su=1.-smoothstep(.05,.3,P);
  c+=su*(vec3(1.,.5,.2)*pow(s,12.)*.4+vec3(1.,.6,.3)*pow(s,220.)*.6+vec3(1.,.9,.7)*smoothstep(.99975,.9999,s));
  // thin high cloud
  vec2 q=d.xz/(d.y+.12);float cl=smoothstep(.45,.95,n(q*vec2(.7,2.4)+T*.006)*.65+n(q*vec2(1.9,6.)+4.)*.35);c=mix(c,hz*1.08,cl*.34*(1.-nt)*smoothstep(.02,.2,y));
  // mountains far away
  float an=atan(d.x,d.z);float rg=.018+.05*n(vec2(an*5.+2.,1.))*n(vec2(an*2.3,7.))+.014*n(vec2(an*19.,3.));float rm=smoothstep(rg+.0025,rg-.0025,d.y);c=mix(c,mix(hz,md,.5)*k3(vec3(.62,.5,.55),vec3(.6),vec3(.8,.82,.86),P),rm*.85);
  // stars
  vec2 g=vec2(atan(d.x,d.z)*95.,d.y*105.),i=floor(g);float r=h(i);vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.7;
  float st=smoothstep(.11,.0,length(o))*step(.9,r)*(.45+.55*sin(T*1.4+r*400.));
  float mw=n(vec2(d.x*3.+d.y*4.,d.y*3.))*smoothstep(.55,.0,abs(d.x*.8+d.y*.55-.35));
  c+=nt*(1.-rm)*smoothstep(.02,.25,y)*(vec3(.85,.92,1.)*st*(.5+r*.8)+vec3(.10,.13,.2)*mw*.55);
  return c;}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y;float nt=smoothstep(.16,.42,P)*(1.-smoothstep(.62,.86,P));
  float z=Z;vec3 ro=vec3(cx(z)+1.75,2.75,z);float ah=(cx(z+34.)-cx(z))/34.;
  vec3 d=normalize(vec3(u.x*.92+ah+M.x*.05,u.y*.92+.24-M.y*.025,1.55));
  vec3 bg=sky(d,nt),c=bg;float t=.8,y=0.;bool hit=false;
  if(d.y<.32){
    float o=t,tm=t,m=1.,w=0.;
    for(int i=0;i<170;i++){vec3 p=ro+d*t;y=p.y-ht(p.xz);if(y<.0012*t){hit=true;break;}if(y/t<m&&t>12.){m=y/t;tm=t;w=t-o;}o=t;t+=max(y*.4,.011*t);if(t>900.)break;}
    // a ray that only just passed a crest: look closely, or the ridge line gets steps
    if(!hit&&m<.03){float a=tm-w,b=tm+max(m*tm*.4,.011*tm);for(int i=0;i<9;i++){float q=mix(a,b,.36),r=mix(a,b,.64);vec3 e=ro+d*q,g=ro+d*r;if((e.y-ht(e.xz))/q<(g.y-ht(g.xz))/r)b=r;else a=q;}float q=(a+b)*.5;vec3 e=ro+d*q;if(e.y-ht(e.xz)<.0012*q){hit=true;t=q;}}
    else if(hit){float a=o,b=t;for(int i=0;i<7;i++){float q=(a+b)*.5;vec3 p=ro+d*q;if(p.y-ht(p.xz)<.0012*q)b=q;else a=q;}t=b;}
    if(!hit&&d.y<0.){hit=true;t=min(t,900.);}
  }
  if(hit){
    vec3 p=ro+d*t;float e=.05+.006*t;vec3 N=normalize(vec3(hd(p.xz-vec2(e,0))-hd(p.xz+vec2(e,0)),2.*e,hd(p.xz-vec2(0,e))-hd(p.xz+vec2(0,e))));
    vec3 L=normalize(P<.5?vec3(.35,.2,.9):vec3(-.65,.3,-.35));
    vec3 lc=k3(vec3(1.35,.66,.3),vec3(.05,.08,.13),vec3(1.12,.82,.66),P),am=k3(vec3(.2,.17,.24),vec3(.018,.032,.06),vec3(.4,.46,.52),P);
    float x=p.x-cx(p.z),ax=abs(x);vec3 al=mix(vec3(.72,.47,.3),vec3(.82,.62,.45),n(p.xz*.03));
    al*=.93+.07*sin(p.x*2.2+p.z*1.1+n(p.xz*.4)*7.)*smoothstep(80.,8.,t);
    float df=max(dot(N,L),0.);float rd=smoothstep(3.75,3.6,ax);
    vec3 as=vec3(.105,.11,.12)*(.86+.28*n(p.xz*vec2(3.,.7)));float w=.05+.0009*t;
    float ln=smoothstep(w+.05,w,abs(ax-3.25))+smoothstep(w+.05,w,ax)*step(.45,fract(p.z/9.));
    as=mix(as,vec3(.86,.83,.75),clamp(ln,0.,1.)*.85);al=mix(al,as,rd);
    c=al*(am+lc*mix(df,.42,rd*.6));
    // headlights
    vec2 hl=vec2(x-1.75,p.z-z);float bm=exp(-pow(hl.x/(1.6+hl.y*.17),2.)*1.1)*smoothstep(2.,9.,hl.y)*exp(-hl.y*.026);
    c+=al*vec3(1.,.87,.66)*bm*2.7*nt;
    float f=1.-exp(-pow(t*.0043,1.35));vec3 fc=sky(normalize(vec3(d.x,.012,d.z)),0.);c=mix(c,fc,f);
  }
  // another bus far ahead
  float bz=z+95.+sin(T*.13)*14.;vec3 b=vec3(cx(bz)+1.75,1.2,bz)-ro;for(int i=0;i<2;i++){vec3 q=normalize(b+vec3(float(i)*1.7-.85,0,0));float g=max(dot(d,q),0.);c+=vec3(1.,.13,.06)*(pow(g,90000.)*1.2+pow(g,5000.)*.22)*(nt*.9+.12);}
  c=c/(1.+c*.22)*1.12;c=pow(max(c,0.),vec3(.86));
  c+=(h(gl_FragCoord.xy+fract(T))-.5)*.018;
  gl_FragColor=vec4(c,1.);}`

export function road(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o }
  const p = gl.createProgram()
  try { gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p) } catch (e) { console.warn(e); return null }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); const loc = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = Object.fromEntries(['R', 'T', 'P', 'Z', 'M'].map((k) => [k, gl.getUniformLocation(p, k)]))
  let q = Math.min(1, 1000 / Math.max(innerWidth, 1)), slow = 0, fast = 0, last = 0
  const size = () => { const w = Math.max(2, Math.round(canvas.clientWidth * q)), h = Math.max(2, Math.round(canvas.clientHeight * q)); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } }
  return (time, prog, dist, mx = 0, my = 0) => {
    const dt = time - last; last = time // draw fewer pixels when the device is slow, more when it is fast
    if (dt < 200) { if (dt > 26) { if (++slow > 14 && q > .3) { q *= .84; slow = fast = 0 } } else { slow = Math.max(0, slow - .5); if (dt < 18 && ++fast > 150 && q < Math.min(1.25, devicePixelRatio)) { q *= 1.12; fast = 0 } } }
    size(); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform1f(U.T, time / 1000 % 4000); gl.uniform1f(U.P, prog); gl.uniform1f(U.Z, dist); gl.uniform2f(U.M, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
