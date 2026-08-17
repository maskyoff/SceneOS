# 3D Physics with React Three Rapier

`@react-three/rapier` is powered by the Rust-based Rapier physics engine compiled to WebAssembly (WASM). It runs 5x-10x faster than legacy JS physics engines.

## 1. Quick Setup & Canonical Boilerplate

```tsx
import { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics, RigidBody, CuboidCollider, RapierRigidBody } from '@react-three/rapier';

function PlayerBall() {
  const bodyRef = useRef<RapierRigidBody>(null!);

  const handleJump = () => {
    bodyRef.current.applyImpulse({ x: 0, y: 8, z: 0 }, true);
    bodyRef.current.applyTorqueImpulse({ x: 0, y: 2, z: 0 }, true);
  };

  return (
    <RigidBody
      ref={bodyRef}
      colliders="ball"
      position={[0, 4, 0]}
      restitution={0.8}
      friction={0.2}
      onClick={handleJump}
    >
      <mesh>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="royalblue" />
      </mesh>
    </RigidBody>
  );
}

export default function PhysicsApp() {
  return (
    <Canvas camera={{ position: [0, 5, 10], fov: 50 }}>
      <ambientLight />
      <directionalLight position={[10, 10, 5]} castShadow />
      <Suspense fallback={null}>
        <Physics gravity={[0, -9.81, 0]} debug={false}>
          <PlayerBall />
          <RigidBody type="fixed" position={[0, -0.5, 0]}>
            <mesh receiveShadow>
              <boxGeometry args={[20, 1, 20]} />
              <meshStandardMaterial color="#333" />
            </mesh>
          </RigidBody>
        </Physics>
      </Suspense>
    </Canvas>
  );
}
```

## 2. RigidBody Types & Forces Reference

* **`dynamic`**: Gravity + collision response (falling boxes, debris).
* **`fixed`**: Static immovable obstacles (ground, walls).
* **`kinematicPosition`**: Moves through anything (moving elevators/platforms).
* **Forces API**:
  * `body.applyImpulse({ x, y, z }, true)`: Instant blast/jump.
  * `body.addForce({ x, y, z }, true)`: Continuous acceleration.
  * `body.setLinvel({ x, y, z }, true)`: Direct linear velocity.

## 3. Colliders & Sensor Triggers

* **Explicit Colliders**: `<CuboidCollider args={[halfX, halfY, halfZ]} />`, `<BallCollider args={[radius]} />`, `<CapsuleCollider args={[halfHeight, radius]} />`.
* **Sensor / Ghost Trigger**: Add `sensor` prop to `<Collider>` to detect entry (`onIntersectionEnter`) without physical bounce.

## 4. Troubleshooting & Gotchas

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **Object Tipping Over** | Unlocked angular rotation | Add `enabledRotations={[false, false, false]}` |
| **Fast Object Passing Through Walls** | Discrete collision tunneling | Enable `ccd={true}` (Continuous Collision Detection) |
| **Trimesh on Dynamic Body** | Rapier disallows dynamic concave trimesh | Use `colliders="hull"` or compound primitives |
| **WASM Not Loading** | Suspense missing around `<Physics>` | Always wrap `<Physics>` inside `<Suspense>` |

## 5. Ready-Made Blueprints & References
* Working Blueprint: [examples/third-person-character-controller.tsx](./examples/third-person-character-controller.tsx)
* Pinball Hinge Joint: [examples/arcade-pinball-game.tsx](./examples/arcade-pinball-game.tsx)
* Overview & Setup: [04_physics_rapier_and_cannon/01_react_three_rapier_guide.md](../../04_physics_rapier_and_cannon/01_react_three_rapier_guide.md)
* RigidBodies & Colliders: [04_physics_rapier_and_cannon/02_rigidbodies_and_colliders.md](../../04_physics_rapier_and_cannon/02_rigidbodies_and_colliders.md)
* Forces & Events: [04_physics_rapier_and_cannon/03_forces_impulses_and_events.md](../../04_physics_rapier_and_cannon/03_forces_impulses_and_events.md)
* Joints: [04_physics_rapier_and_cannon/04_joints_and_character_controllers.md](../../04_physics_rapier_and_cannon/04_joints_and_character_controllers.md)
