# SceneOS
- **SceneOS** (`.claude/skills/sceneos/SKILL.md`): 3D web development engine for Three.js (r160+), React Three Fiber, WebGPU, and Rapier physics.
- **Workflow**: When asked to build, modify, or debug any 3D scene, hero, shader, or model, open `.claude/skills/sceneos/SKILL.md`, load the matching guide from `reference/`, and use blueprints from `examples/`.
- **Enforce**: Zero `setState` in `useFrame`, clamp `<Canvas dpr={[1, 2]}>`, add `<Preload all />`, and normalize models with `<Resize>` + `<Center bottom>`.
