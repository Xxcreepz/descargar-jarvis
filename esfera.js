// La esfera de Jarvis: las mismas fórmulas que dibuja la aplicación (esfera/gpu/orbe_mac.m), en la tarjeta gráfica del visitante.
(function () {
  const lienzo = document.getElementById('esfera'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MODOS = { reposo: [0, .05, .6], escucha: [1, .08, 1], piensa: [2, .10, 2.2], habla: [3, .12, 1.5] };
  // color, fuerza, radio, sitio, velocidades y fase de cada mancha
  const S = [[.95, .80, -.40, .05, .31, .23, 0], [1, .95, .42, .10, .27, .35, 1.3], [.95, .62, -.42, .62, .22, .30, 2.1], [.90, .48, .80, -.55, .25, .20, 3], [.85, .55, -.15, .35, .40, .30, 4.2], [.85, .60, .35, .50, .30, .25, 5], [.95, .55, -.05, -.50, .20, .15, .7], [.70, .40, -.80, -.20, .18, .22, 6.1]];
  let modo = 'reposo', amp = .05, flujo = .6, fluido = 7.7, t = 12.3, antes = 0, seve = true, nivel = 0;
  window.Esfera = { modo(m) { modo = m; if (quieto) pinta(0); }, tema() { pinta(0); } };
  const gl = lienzo.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) { lienzo.style.display = 'none'; return; }
  const FS = `precision highp float;
uniform vec2 lado;uniform float R,r,amp,nivel,modo,esc,a1,a2,a3,a4;uniform vec3 fondo;uniform vec4 m[8];
vec3 col(int i){if(i==0)return vec3(42.,60.,255.);if(i==1)return vec3(0.,196.,255.);if(i==2)return vec3(205.,80.,255.);if(i==3)return vec3(255.,100.,215.);if(i==4)return vec3(82.,40.,255.);if(i==5)return vec3(90.,225.,255.);if(i==6)return vec3(255.);return vec3(255.,110.,225.);}
float s1(float x){return clamp(x,0.,1.);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,lado.y-gl_FragCoord.y)-lado*.5;float dist=length(p);vec3 v=fondo;
 if(dist>R*1.40){float r0=R*1.46*(1.+amp*.02),L0=R*.10,lw=max(1.5*esc,R*.012)*.5,ang=atan(p.y,p.x)+1.5707963,c=floor(ang/6.283185*120.+.5);
  for(int q=-1;q<=1;q++){float i=mod(c+float(q)+240.,120.),f=i/120.,an=f*6.283185-1.5707963,act=(sin(i*.45+a1)*.5+.5)*(.55+.45*sin(i*.13-a2)),len=L0*(1.+nivel*1.7*act);vec4 k=act*nivel>.28?vec4(84.,96.,126.,.95):vec4(124.,134.,155.,.88);
   if(modo==2.){float s=fract(f-a3);if(s<.13){len=L0*(1.2+.8*(1.-s/.13));k=vec4(112.,72.,255.,.95-s*3.);}}
   if(modo==3.&&act>.7)k=vec4(100.,84.,235.,.92);
   vec2 u=vec2(cos(an),sin(an));v=mix(v,k.rgb,k.a*s1(lw+.5-seg(p,u*r0,u*(r0+len))));}}
 float h=s1((length(vec2(p.x,p.y-.15*r))/r-.6)/.9);v=mix(v,vec3(90.,90.+20.*h,255.),(.13+amp*.4)*(1.-h));
 float cubre=s1(r+.5-dist);
 if(cubre>0.){float k=s1((p.x+p.y)/(4.*r)+.5);vec3 s=k<.5?mix(vec3(47.,176.,255.),vec3(26.,168.,255.),k*2.):mix(vec3(26.,168.,255.),vec3(74.,60.,255.),k*2.-1.);
  for(int i=0;i<8;i++)s=mix(s,col(i),m[i].w*s1(1.-length(p-m[i].xy)/m[i].z));
  float g=((p.x+r)*1.7+(p.y+.6*r)*.3)/(2.98*r);
  if(g>0.&&g<1.){float u=(p.x+.95*r)/(1.55*r),al=.07+amp*.9,fx=max(max(-.95*r-p.x,p.x-.60*r),0.);
   for(int i=0;i<8;i++){float n=float(i),f=u*5.5+a4+n*.55,y=r*(-.40+n*.085-.42*u+al*sin(f)),pe=(-.42+al*5.5*cos(f))/1.55;bool os=mod(n,2.)<.5;float dd=length(vec2(abs(p.y-y)/sqrt(1.+pe*pe),fx)),cu=s1(r*(os?.035:.025)+.5-dd);if(cu<=0.)continue;vec4 c;
    if(g<.35){float q=g/.35;c=os?vec4(30.,50.+10.*q,255.,.30*q):vec4(255.,255.,255.,.34*q);}
    else if(g<.75){float q=(g-.35)/.40;c=os?vec4(mix(vec3(30.,60.,255.),vec3(210.,80.,255.),q),.30-.04*q):vec4(255.,255.,255.,.34-.06*q);}
    else{float q=(g-.75)/.25;c=os?vec4(mix(vec3(210.,80.,255.),vec3(255.),q),.26*(1.-q)):vec4(255.,255.,255.,.28*(1.-q));}
    s=mix(s,c.rgb,c.a*cu);}}
  float b=length(vec2(p.x-r*.02,(p.y+r*.36)/.62))/(r*.62);s=mix(s,vec3(255.),b<.5?.92-1.08*b:max(.76*(1.-b),0.));
  float e=s1((dist/r-.55)/.45);s=mix(s,vec3(40.+20.*e,50.+10.*e,220.+10.*e),.20*e);
  s=mix(s,vec3(255.,120.,235.),.5*s1(1.-length(vec2(p.x-r*.1,p.y-r*.95))/(r*.7)));v=mix(v,s,cubre);}
 float filo=s1(.8*esc+.5-abs(dist-(r-.8*esc)));
 if(filo>0.){float k=s1((p.x+p.y)/(4.*r)+.5);vec4 q=k<.5?mix(vec4(255.,255.,255.,.55),vec4(120.,150.,255.,.15),k*2.):mix(vec4(120.,150.,255.,.15),vec4(255.,150.,240.,.55),k*2.-1.);v=mix(v,q.rgb,q.a*filo);}
 gl_FragColor=vec4(v/255.,1.);}`;
  function pieza(tipo, texto) { const s = gl.createShader(tipo); gl.shaderSource(s, texto); gl.compileShader(s); return s; }
  const pr = gl.createProgram(); gl.attachShader(pr, pieza(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, pieza(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); lienzo.style.display = 'none'; return; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n), U = {}; for (const n of ['lado', 'R', 'r', 'amp', 'nivel', 'modo', 'esc', 'a1', 'a2', 'a3', 'a4', 'fondo', 'm']) U[n] = u(n);
  function pinta(dt) {
    const k = Math.min(devicePixelRatio || 1, 2), L = Math.round(lienzo.clientWidth * k); if (!L) return; if (lienzo.width !== L) { lienzo.width = lienzo.height = L; gl.viewport(0, 0, L, L); }
    const [n, a, f] = MODOS[modo]; let v = 0;
    if (modo === 'habla') v = Math.max(0, .34 + .30 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1) + .08 * Math.sin(t * 13)); if (modo === 'piensa') v = .2 + .2 * Math.sin(t * 3.2); if (modo === 'escucha') v = .22 + .14 * Math.sin(t * 5.1) * Math.sin(t * 1.7);
    t += dt; nivel += (v - nivel) * Math.min(1, dt * 14 || 1); amp += (a + nivel * (modo === 'reposo' ? .15 : .34) - amp) * Math.min(1, dt * 7); flujo += (f * (1 + nivel * .9) - flujo) * Math.min(1, dt * 3); fluido += dt * flujo;
    const R = L * .27, r = R * (1 + amp * .10 + .008 * Math.sin(t * 1.4)), M = new Float32Array(32);
    S.forEach((s, i) => { M[i * 4] = (s[2] + .3 * Math.sin(fluido * s[4] + s[6])) * r; M[i * 4 + 1] = (s[3] + .3 * Math.cos(fluido * s[5] + s[6] * 1.7)) * r; M[i * 4 + 2] = s[1] * r; M[i * 4 + 3] = s[0]; });
    const claro = document.documentElement.dataset.tema === 'claro', V = 6.283185307;
    gl.uniform2f(U.lado, L, L); gl.uniform1f(U.R, R); gl.uniform1f(U.r, r); gl.uniform1f(U.amp, amp); gl.uniform1f(U.nivel, nivel); gl.uniform1f(U.modo, n); gl.uniform1f(U.esc, k); gl.uniform1f(U.a1, t * 6 % V); gl.uniform1f(U.a2, t * 1.7 % V); gl.uniform1f(U.a3, t * .45 % 1); gl.uniform1f(U.a4, fluido * 1.3 % V);
    gl.uniform3f(U.fondo, ...(claro ? [247, 249, 252] : [15, 20, 34])); gl.uniform4fv(U.m, M); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  let marcha = false;
  function sigue(ms) { if (!seve || document.hidden) { marcha = false; return; } pinta(Math.min((ms - antes) / 1000, .05)); antes = ms; requestAnimationFrame(sigue); }
  function arranca() { if (!marcha && !quieto && seve && !document.hidden) { marcha = true; antes = performance.now(); requestAnimationFrame(sigue); } }
  pinta(0); addEventListener('resize', () => pinta(0)); document.addEventListener('visibilitychange', arranca);
  new IntersectionObserver(l => { seve = l[0].isIntersecting; arranca(); }).observe(lienzo); arranca();
})();
