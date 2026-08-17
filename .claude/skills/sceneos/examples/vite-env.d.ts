/// <reference types="vite/client" />

// Shaders
declare module '*.glsl' {
  const content: string;
  export default content;
}
declare module '*.vert' {
  const content: string;
  export default content;
}
declare module '*.frag' {
  const content: string;
  export default content;
}
declare module '*.vs' {
  const content: string;
  export default content;
}
declare module '*.fs' {
  const content: string;
  export default content;
}

// 3D Models & Data
declare module '*.glb' {
  const src: string;
  export default src;
}
declare module '*.gltf' {
  const src: string;
  export default src;
}
declare module '*.hdr' {
  const src: string;
  export default src;
}
declare module '*.exr' {
  const src: string;
  export default src;
}
