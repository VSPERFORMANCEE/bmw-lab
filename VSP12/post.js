function postprocess(){
 const post=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const depth=new T.DepthTexture(2,2,T.UnsignedIntType);
 const rt=new T.WebGLRenderTarget(2,2,{samples:4,depthTexture:depth});
 let uniforms={pic:{value:rt.texture},dep:{value:depth},pixels:{value:new T.Vector2()},near:{value:camera.near},far:{value:camera.far}};
 const shader=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D pic,dep;
 uniform float near,far;
 uniform vec2 pixels;
 float dist(vec2 u){float z=texture2D(dep,u).r;return near*far/(far-z*(far-near));}
 void main(){
  vec4 c=texture2D(pic,v);
  float z=dist(v);
  if(z<far*.98){
   float world=z*.425/pixels.y;
   float ao=0.;
   float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
   float a=seed*1.1;
   vec2 dir=vec2(cos(a),sin(a));
   vec2 slope=vec2(dFdx(z),dFdy(z));
   if(length(slope)>world*3.)slope=vec2(0.);
   float dx=clamp(23./world,6.,54.);
   for(int i=0;i<20;i++){
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    float f=(float(i)+.5)/20.;
    float r=1.+dx*f*f;
    float dz=z-dist(v+dir*r/pixels);
    float h=dz+dot(dir*r,slope);
    ao+=smoothstep(.05,.94,h/(world*r+.05))*(1.-smoothstep(8.,65.,abs(dz)));
   }
   c.rgb*=exp(-ao*.105);
   c.rgb+=.016*c.rgb*(seed-.5);
  }
  gl_FragColor=c;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
 return {resize(){let s=renderer.getDrawingBufferSize(uniforms.pixels.value);rt.setSize(s.x,s.y)},draw(){renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,ortho)},dispose(){rt.dispose();shader.dispose()}}
}
