// A live desert road. p goes from 0 (sunset, leaving Doha) through night (.5) to morning (1).
// Two passes: the scene, then edge smoothing at full screen sharpness. Sand and asphalt are photographed surfaces.
const V = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`
const F = `#version 300 es
precision highp float;precision highp sampler2D;
uniform vec2 R;uniform float T,P,Z,B;uniform vec2 M;uniform sampler2D S,A;out vec4 O;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float cx(float z){return sin(z*.011)*9.+sin(z*.0043+1.)*16.;}
// a dune climbs slowly on the wind side and drops steeply behind the crest
float prf(float u){float f=fract(u);float g=f<.7?f/.7:(1.-f)/.3;return mix(g,g*g*(3.-2.*g),.62);}
float dune(vec2 p){
  vec2 q=p+vec2(n(p*.012),n(p*.014+9.))*58.;
  float a=n(p*.0075+3.);
  return prf(q.x*.0105+q.y*.0062)*(2.+15.*a*a)+prf(q.x*.021-q.y*.017+.3)*(.6+2.6*n(p*.017))+n(p*.05)*1.1;}
float ht(vec2 p){float d=abs(p.x-cx(p.y));return dune(p)*smoothstep(7.,80.,d)+(n(p*.21)-.35)*.34*smoothstep(4.6,10.,d)-.12*smoothstep(4.2,5.6,d);}
vec3 k3(vec3 a,vec3 b,vec3 c,float p){return p<.5?mix(a,b,smoothstep(0.,.42,p)):mix(b,c,smoothstep(.6,1.,p));}
vec3 HZ(){return k3(vec3(1.,.6,.31),vec3(.07,.13,.2),vec3(.97,.83,.72),P);}
vec3 land(){return k3(vec3(.42,.235,.17),vec3(.022,.04,.066),vec3(.6,.5,.45),P);}
vec3 sun(){return normalize(vec3(.12,.036-P*.26,1.));}
vec3 air(vec3 d,float nt){
  float y=max(d.y,0.);vec3 hz=HZ(),md=k3(vec3(.68,.42,.33),vec3(.03,.065,.12),vec3(.66,.74,.8),P),tp=k3(vec3(.1,.18,.27),vec3(.008,.02,.05),vec3(.32,.48,.6),P);
  vec3 c=mix(hz,md,smoothstep(0.,.22,y));return mix(c,tp,smoothstep(.1,.64,y));}
// far dunes: three soft lines, each paler than the one before it
float line(float a,float f,float s){return prf(a*f+s+n(vec2(a*f*.9,s))*.9)*(.35+.65*n(vec2(a*f*.6+s,2.)))+.16*n(vec2(a*f*3.1,s+5.));}
vec3 sky(vec3 d,float nt,float pa){
  vec3 hz=HZ(),c=air(d,nt),sd=sun();float s=max(dot(d,sd),0.),su=1.-smoothstep(.05,.3,P),y=max(d.y,0.);
  c+=su*(vec3(1.,.52,.2)*pow(s,14.)*.3+vec3(1.,.62,.3)*pow(s,260.)*.5+vec3(1.,.75,.4)*pow(s,2600.)*.6);
  vec2 q=d.xz/(d.y+.12);float w=n(q*vec2(.5,1.7)+T*.004);float cl=smoothstep(.42,.95,w*.5+n(q*vec2(1.3,5.)+w*2.+T*.007)*.3+n(q*vec2(3.7,13.)+w*3.)*.2);
  c=mix(c,mix(hz*1.1,air(vec3(0,.5,1),nt),smoothstep(.1,.6,y)*.35),cl*.42*(1.-nt)*smoothstep(.03,.2,y));
  // the disc belongs to the sky, so everything on the ground covers it
  c+=su*vec3(7.,5.2,3.)*smoothstep(.99984-pa*.02,.99984+pa*.02,s);
  vec2 g=vec2(atan(d.x,d.z)*95.,d.y*105.),i=floor(g);float r=h(i);vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.7;
  float st=smoothstep(.11,.0,length(o))*step(.9,r)*(.45+.55*sin(T*1.4+r*400.));
  float mw=n(vec2(d.x*3.+d.y*4.,d.y*3.))*smoothstep(.55,.0,abs(d.x*.8+d.y*.55-.35));
  c+=nt*smoothstep(.02,.25,y)*(vec3(.85,.92,1.)*st*(.5+r*.8)+vec3(.10,.13,.2)*mw*.55);
  float an=atan(d.x,d.z);vec3 ld=land();
  for(int k=0;k<3;k++){float f=float(k);float rg=0.;
    if(k==0)rg=.047*line(an,2.1,4.)+.021;if(k==1)rg=.034*line(an,3.9,8.3)+.012;if(k==2)rg=.022*line(an,6.3,2.2)+.004;
    float m=smoothstep(rg+pa*.8,rg-pa*.8,d.y);
    vec3 lc=mix(hz,ld,.34+.17*f);lc=mix(lc,hz,.3*smoothstep(rg,rg-.05,d.y)); // haze gathers low
    lc+=su*vec3(.5,.24,.08)*pow(s,60.)*(.5-.12*f);
    c=mix(c,lc,m);}
  return c;}
float I(float z){float f=z/9.;return floor(f)*.5+max(fract(f)-.5,0.);} // painted length up to z
vec3 tri(sampler2D s,vec2 p,float k,vec2 gx,vec2 gy){return textureGrad(s,p*k,gx*k,gy*k).rgb;}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y;float nt=smoothstep(.16,.42,P)*(1.-smoothstep(.62,.86,P)),su=1.-smoothstep(.05,.3,P),pa=1.19/R.y;
  float z=Z;vec3 ro=vec3(cx(z)+1.75,2.75,z);float ah=(cx(z+34.)-cx(z))/34.;
  vec3 d=normalize(vec3(u.x*.92+ah+M.x*.05,u.y*.92+.24-M.y*.025,1.55));
  vec3 c=vec3(0);float t=.8,y=0.;bool hit=false;
  if(d.y<.3){
    float o=t,tm=t,m=1.,w=0.;
    for(int i=0;i<200;i++){vec3 p=ro+d*t;y=p.y-ht(p.xz);if(y<.0007*t){hit=true;break;}if(y/t<m&&t>12.){m=y/t;tm=t;w=t-o;}o=t;t+=max(y*.42,(t>90.?.017:.011)*t);if(t>1000.)break;}
    if(!hit&&t<1000.&&y<.02*t)hit=true; // still skimming the sand when the steps ran out
    if(!hit&&m<.03){float a=tm-w,b=tm+max(m*tm*.42,.017*tm);for(int i=0;i<9;i++){float q=mix(a,b,.36),r=mix(a,b,.64);vec3 e=ro+d*q,g=ro+d*r;if((e.y-ht(e.xz))/q<(g.y-ht(g.xz))/r)b=r;else a=q;}float q=(a+b)*.5;vec3 e=ro+d*q;if(e.y-ht(e.xz)<.0007*q){hit=true;t=q;}}
    else if(hit){float a=o,b=t;for(int i=0;i<8;i++){float q=(a+b)*.5;vec3 p=ro+d*q;if(p.y-ht(p.xz)<.0007*q)b=q;else a=q;}t=b;}
    if(!hit&&d.y<-.004){hit=true;t=min(t,1000.);}
  }
  vec3 L=normalize(P<.5?vec3(.3,.16,.92):vec3(-.65,.32,-.35));
  vec3 lc=k3(vec3(1.5,.86,.45),vec3(.05,.08,.13),vec3(1.2,.95,.76),P),am=k3(vec3(.27,.225,.25),vec3(.018,.032,.06),vec3(.42,.47,.53),P);
  // the bus that travels with us
  float bz=z+72.+sin(T*.13)*9.,bh=(cx(bz+11.)-cx(bz))/11.;vec3 bo=vec3(ro.x-(cx(bz)+1.75)-bh*(z-bz),ro.y-1.98,z-bz-5.5),bd=vec3(d.x-bh*d.z,d.y,d.z);
  vec3 iv=1./bd,t1=(-vec3(1.25,1.58,5.5)-bo)*iv,t2=(vec3(1.25,1.58,5.5)-bo)*iv,mn=min(t1,t2),mx=max(t1,t2);float tb=max(max(mn.x,mn.y),mn.z);bool bus=tb<min(min(mx.x,mx.y),mx.z)&&tb>0.&&(!hit||tb<t);
  if(bus){
    vec3 q=bo+bd*tb;vec3 al;float df;float e=tb*pa;
    if(mn.z>mn.x&&mn.z>mn.y){ // the back
      vec2 b=q.xy;al=vec3(.62,.6,.55);float win=smoothstep(1.06+e,1.06-e,abs(b.x))*smoothstep(.02-e,.02+e,b.y)*smoothstep(1.2+e,1.2-e,b.y);
      al=mix(al,vec3(.035,.045,.055),win);al*=mix(.22,1.,smoothstep(-1.2-e,-1.2+e,b.y));al=mix(al,vec3(.1,.22,.26),smoothstep(-.34-e,-.34+e,b.y)*smoothstep(-.14+e,-.14-e,b.y));
      df=max(-L.z,0.);c=al*(am*1.1+lc*df)+win*HZ()*.05;
      float lm=smoothstep(.17+e,.17-e,abs(abs(b.x)-1.))*smoothstep(.2+e,.2-e,abs(b.y+.72));c=mix(c,vec3(.5,.03,.02)+vec3(2.6,.3,.16)*(nt+.25),lm);
      c+=al*vec3(1.,.87,.66)*nt*.4;
    }else{al=q.y>.1&&q.y<1.15?vec3(.05,.06,.07):vec3(.62,.6,.55);df=mn.x>mn.y?max(sign(-bd.x)*L.x,0.):max(L.y,0.);c=al*(am+lc*df);}
    t=tb;
  }else if(hit){
    vec3 p=ro+d*t;float e=max(.05,t*pa*1.6);vec3 N=normalize(vec3(ht(p.xz-vec2(e,0))-ht(p.xz+vec2(e,0)),2.*e,ht(p.xz-vec2(0,e))-ht(p.xz+vec2(0,e))));
    // how much ground one pixel covers, across and along; along also carries the blur of driving
    float gz=max(dot(-d,N),.012),wx=t*pa,wz=t*pa/gz+B*smoothstep(60.,4.,t);vec2 fw=normalize(vec2(ah,1.)),gy=fw*wz,gx=vec2(fw.y,-fw.x)*wx;
    float x=p.x-cx(p.z),ax=abs(x);
    vec3 s1=tri(S,p.xz,.31,gx,gy),s2=tri(S,p.zx*vec2(1,-1)+3.7,.071,gx.yx,gy.yx),a1=tri(A,vec2(x,p.z),.36,vec2(wx,0),vec2(0,wz)),a2=tri(A,vec2(p.z,x)+1.3,.083,vec2(0,wx),vec2(wz,0));
    vec3 al=mix(vec3(.60,.435,.29),vec3(.72,.55,.385),n(p.xz*.03)*.7+n(p.xz*.4)*.3)*(.32+1.47*s1.r)*mix(1.,.42+1.25*s2.r,.6);
    // wind ripples, only where a pixel is small enough to hold them
    float rp=smoothstep(.34,.08,wz)*smoothstep(4.6,9.,ax),rw=n(p.xz*.33)*7.+n(p.xz*.09)*9.,rx=cos((p.x*.82+p.z*.5)*13.+rw);
    vec3 Ns=normalize(N+vec3(.82,0,.5)*rx*.17*rp+vec3(s1.g-.5,0,s1.b-.5)*.9*smoothstep(1.2,.1,wz));
    // drifted sand eats into the edge of the road
    float ed=3.95+(n(vec2(p.z*.23,sign(x)*4.))-.5)*.75+(s1.r-.46)*.9,rd=smoothstep(wx+.05,-wx-.05,ax-ed),dr=rd*smoothstep(1.3,.0,ed-ax)*.6*s1.r;
    vec3 as=vec3(.1,.098,.096)*(.35+1.35*a1.r)*(.55+.95*a2.r);as*=1.-.16*exp(-pow((abs(abs(x)-1.75)-.85)/.34,2.)); // wheel tracks
    float hw=.075,wl=max(wx,.012),dash=clamp((I(p.z+wz*.5)-I(p.z-wz*.5))*9./max(wz,.001),0.,1.);
    float le=clamp((hw+wl*.5-abs(ax-3.35))/wl,0.,1.)*min(1.,2.*hw/wl+.0),lm=clamp((hw+wl*.5-ax)/wl,0.,1.)*min(1.,2.*hw/wl)*dash;
    float wear=smoothstep(.12,.42,a1.r+a2.r*.35);as=mix(as,vec3(.74,.72,.66),(le+lm)*mix(.5,.9,wear));
    as=mix(as,al,dr);vec3 mt=mix(al,as,rd);Ns=normalize(mix(Ns,vec3((a1.g-.5)*.5,1,(a1.b-.5)*.5),rd));
    float sh=1.;if(nt<.9){float k=1.;for(int i=0;i<11;i++){vec3 q=p+L*k;q.y+=.05;sh=min(sh,.5+7.*(q.y-ht(q.xz))/k);k*=1.5;}sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);}
    float df=max(dot(Ns,L),0.)*sh,sky1=.62+.38*N.y;
    c=mt*(am*sky1+lc*df*1.15);
    // low light slides along the asphalt
    float fr=pow(1.-max(dot(vec3(0,1,0),-d),0.),7.);vec3 rf=reflect(d,normalize(vec3((a1.g-.5)*.22,1,(a1.b-.5)*.22)));
    c+=rd*(1.-dr)*(HZ()*fr*.26*(1.-nt*.7)+su*sh*vec3(1.6,.9,.42)*pow(max(dot(rf,sun()),0.),70.)*.32);
    float bs=smoothstep(2.6,.9,abs(p.x-(cx(p.z)+1.75)))*smoothstep(bz-3.,bz+.5,p.z)*smoothstep(bz+15.,bz+11.,p.z);c*=1.-.7*bs;
    vec2 hl=vec2(x-1.75,p.z-z);float bm=exp(-pow(hl.x/(1.6+hl.y*.17),2.)*1.1)*smoothstep(2.,9.,hl.y)*exp(-hl.y*.026);
    c+=mt*vec3(1.,.87,.66)*bm*3.*nt*mix(1.,.6+.6*max(dot(Ns,-d),0.)/gz*.5,.3);
    c+=rd*vec3(1.,.08,.04)*nt*.05*exp(-pow((p.z-bz+5.)/7.,2.))*exp(-pow((x-1.75)/2.2,2.)); // its lamps on the road
    float f=1.-exp(-pow(t*.0031,1.3));vec3 fc=mix(HZ(),land(),.3);fc+=su*vec3(.5,.24,.08)*pow(max(dot(d,sun()),0.),60.)*.5;c=mix(c,fc,f);
  }else c=sky(d,nt,pa);
  // glare and lamps are in the lens, so they lie over everything
  c+=su*vec3(1.,.55,.22)*pow(max(dot(d,sun()),0.),36.)*.07;
  vec3 b=vec3(cx(bz)+1.75,1.26,bz)-ro;for(int i=0;i<2;i++){vec3 q=normalize(b+vec3(float(i)*2.-1.,0,0));float g=max(dot(d,q),0.);c+=vec3(1.,.13,.06)*(pow(g,60000.)*.7+pow(g,5000.)*.2)*(nt*.95+.05);}
  c=c/(1.+c*.22)*1.12;c=pow(max(c,0.),vec3(.86));
  O=vec4(c+(h(gl_FragCoord.xy+fract(T))-.5)*.008,1.);}`
// second pass: smooth the stair steps along edges (FXAA), then a little lens falloff and film grain
const G = `#version 300 es
precision highp float;uniform sampler2D S;uniform vec2 R,Q;uniform float T;out vec4 O;
float l(vec3 c){return dot(c,vec3(.299,.587,.114));}float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 v=gl_FragCoord.xy/R,e=1./Q;vec3 m=texture(S,v).rgb;
  float a=l(texture(S,v+vec2(-1,-1)*e).rgb),b=l(texture(S,v+vec2(1,-1)*e).rgb),c=l(texture(S,v+vec2(-1,1)*e).rgb),d=l(texture(S,v+e).rgb),o=l(m);
  float lo=min(o,min(min(a,b),min(c,d))),hi=max(o,max(max(a,b),max(c,d)));
  if(hi-lo>max(.012,hi*.06)){vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.0078);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*e;
    vec3 x=.5*(texture(S,v-g/6.).rgb+texture(S,v+g/6.).rgb),y=x*.5+.25*(texture(S,v-g*.5).rgb+texture(S,v+g*.5).rgb);float k=l(y);m=k<lo||k>hi?x:y;}
  vec2 u=v-.5;m*=1.-dot(u,u)*.28;m+=(h(gl_FragCoord.xy+fract(T)*61.)-.5)*.022;O=vec4(m,1.);}`

export function road(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null
  const make = (src, names) => {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, src]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o) }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    return [p, Object.fromEntries(names.map((k) => [k, gl.getUniformLocation(p, k)]))]
  }
  let one, two; try { one = make(F, ['R', 'T', 'P', 'Z', 'B', 'M', 'S', 'A']); two = make(G, ['S', 'R', 'Q', 'T']) } catch (e) { console.warn(e); return null }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), tex = (unit) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); return x }
  const load = (unit, name) => { // an even surface until the photograph arrives
    const x = tex(unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([118, 128, 128, 255]))
    const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); draw.ready?.() }
    im.src = new URL(`img/${name}.jpg`, import.meta.url)
  }
  load(0, 'sand'); load(1, 'asphalt')
  const buf = tex(2), fb = gl.createFramebuffer(); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, buf, 0)
  let q = 0, top = 1.5, slow = 0, fast = 0, last = 0, w = 0, hh = 0, was = null
  const size = () => {
    const dpr = Math.min(devicePixelRatio, 2), W = Math.max(2, Math.round(canvas.clientWidth * dpr)), H = Math.max(2, Math.round(canvas.clientHeight * dpr))
    if (!q) q = Math.min(1, Math.sqrt((innerWidth < 860 ? 5e5 : 1.6e6) / (W * H))) // a safe start, then as sharp as this device allows
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    const a = Math.round(W * q), b = Math.round(H * q); if (a !== w || b !== hh) { w = a; hh = b; gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, hh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null) }
  }
  const draw = (time, prog, dist, mx = 0, my = 0) => {
    const dt = time - last; last = time
    if (dt < 200) { if (dt > 26) { if (++slow > 12 && q > .25) { top = q *= .85; slow = fast = 0 } } else { slow = Math.max(0, slow - .5); if (dt < 18 && ++fast > 70 && q * 1.15 < top) { q *= 1.15; fast = 0 } } }
    size(); const sec = time / 1000 % 4000, v = was === null ? .2 : Math.min(3, Math.max(.1, Math.abs(dist - was) * .8)); was = dist
    gl.useProgram(one[0]); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, hh)
    let U = one[1]; gl.uniform2f(U.R, w, hh); gl.uniform1f(U.T, sec); gl.uniform1f(U.P, prog); gl.uniform1f(U.Z, dist); gl.uniform1f(U.B, v); gl.uniform2f(U.M, mx, my); gl.uniform1i(U.S, 0); gl.uniform1i(U.A, 1); gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.useProgram(two[0]); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height)
    U = two[1]; gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform2f(U.Q, w, hh); gl.uniform1f(U.T, sec); gl.uniform1i(U.S, 2); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  draw.scale = () => q
  return draw
}
