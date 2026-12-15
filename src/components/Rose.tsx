import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildDust, buildRose } from "../buildRose";
import { dustFragment, dustVertex, roseFragment, roseVertex } from "../shaders/roseShaders";

type Props = {
  bloom: number;
  density?: number;
};

export function Rose({ bloom, density = 1 }: Props) {
  const roseRef = useRef<THREE.Points>(null);
  const dustRef = useRef<THREE.Points>(null);
  const { gl } = useThree();
  const dpr = gl.getPixelRatio();

  const rose = useMemo(() => buildRose(density), [density]);
  const dust = useMemo(() => buildDust(Math.floor(2200 * density)), [density]);

  const roseUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBloom: { value: 0 },
      uPixelRatio: { value: dpr },
    }),
    [dpr],
  );

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBloom: { value: 0 },
      uPixelRatio: { value: dpr },
    }),
    [dpr],
  );

  const roseGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(rose.position, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(rose.aSeed, 1));
    g.setAttribute("aLayer", new THREE.BufferAttribute(rose.aLayer, 1));
    g.setAttribute("aKind", new THREE.BufferAttribute(rose.aKind, 1));
    return g;
  }, [rose]);

  const dustGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(dust.position, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(dust.aSeed, 1));
    return g;
  }, [dust]);

  const roseMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: roseUniforms,
        vertexShader: roseVertex,
        fragmentShader: roseFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    [roseUniforms],
  );

  const dustMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: dustUniforms,
        vertexShader: dustVertex,
        fragmentShader: dustFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [dustUniforms],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    roseUniforms.uTime.value = t;
    roseUniforms.uBloom.value = bloom;
    dustUniforms.uTime.value = t;
    dustUniforms.uBloom.value = bloom;
    if (roseRef.current) roseRef.current.rotation.y = Math.sin(t * 0.15) * 0.08;
  });

  return (
    <group position={[0, -0.15, 0]}>
      <points ref={roseRef} geometry={roseGeo} material={roseMat} />
      <points ref={dustRef} geometry={dustGeo} material={dustMat} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.42, 0]} receiveShadow>
        <circleGeometry args={[2.4, 64]} />
        <meshStandardMaterial color="#080a0e" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}
