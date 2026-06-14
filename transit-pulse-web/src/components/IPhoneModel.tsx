import {
  useEffect,
  useRef,
} from "react";

import {
  useGLTF,
  useTexture,
} from "@react-three/drei";

import * as THREE from "three";

interface IphoneModelProps {
  activeScreen?: number;
  [key: string]: any;
}

export default function IphoneModel({
  activeScreen = 0,
  ...props
}: IphoneModelProps) {
  const { scene } = useGLTF(
    "assets/models/iphone.glb"
  ) as {
    scene: THREE.Group;
  };

  const isMobile =
    typeof window !== "undefined" &&
    window.innerWidth < 768;

  const texturePaths: string[] =
    isMobile
      ? [
          "/assets/screenshots/iphoneMobile.png",
        ]
      : [
          "/assets/screenshots/iphone.png",
        ];

  const textures = useTexture(
    texturePaths
  ) as THREE.Texture[];

  const screenMatRef =
    useRef<THREE.MeshBasicMaterial | null>(
      null
    );

  /**
   * TEXTURE SETUP
   */
  useEffect(() => {
    textures.forEach((texture) => {
      texture.flipY = false;

      texture.colorSpace =
        THREE.SRGBColorSpace;

      texture.minFilter =
        THREE.LinearFilter;

      texture.magFilter =
        THREE.LinearFilter;

      texture.wrapS =
        THREE.ClampToEdgeWrapping;

      texture.wrapT =
        THREE.ClampToEdgeWrapping;

      texture.generateMipmaps =
        false;

      texture.repeat.set(1, 1);

      texture.offset.set(0, 0);

      texture.center.set(0, 0);

      texture.needsUpdate = true;
    });
  }, [textures]);

  /**
   * APPLY TEXTURES
   */
  useEffect(() => {
    scene.traverse((child) => {
      const mesh =
        child as THREE.Mesh;

      if (!mesh.isMesh) return;

      mesh.frustumCulled = false;

      const meshName =
        mesh.name.toLowerCase();

      if (
        !meshName.includes("screen")
      )
        return;

      /**
       * UV FIX
       */
      const geometry =
        mesh.geometry as THREE.BufferGeometry;

      if (
        !geometry.userData
          .uvsCorrected
      ) {
        geometry.computeBoundingBox();

        const bbox =
          geometry.boundingBox;

        if (!bbox) return;

        const width =
          bbox.max.x - bbox.min.x;

        const height =
          bbox.max.y - bbox.min.y;

        const posAttr =
          geometry.attributes
            .position as THREE.BufferAttribute;

        const uvAttr =
          geometry.attributes
            .uv as THREE.BufferAttribute;

        if (posAttr && uvAttr) {
          const uvArray =
            new Float32Array(
              uvAttr.count * 2
            );

          for (
            let i = 0;
            i < uvAttr.count;
            i++
          ) {
            const x =
              posAttr.getX(i);

            const y =
              posAttr.getY(i);

            const u =
              (bbox.max.x - x) /
              width;

            const v =
              (bbox.max.y - y) /
              height;

            uvArray[i * 2] = u;
            uvArray[
              i * 2 + 1
            ] = v;
          }

          geometry.setAttribute(
            "uv",
            new THREE.BufferAttribute(
              uvArray,
              2
            )
          );

          geometry.attributes.uv.needsUpdate =
            true;

          geometry.userData.uvsCorrected =
            true;

          geometry.userData.meshAspect =
            width / height;
        }
      }

      const meshAspect =
        geometry.userData
          .meshAspect || 0.4633;

      /**
       * DESKTOP:
       * keep aspect correction
       *
       * MOBILE:
       * use screenshots directly
       */
      textures.forEach((texture) => {
        if (!texture.image)
          return;

        if (isMobile) {
          texture.repeat.set(1, 1);
          texture.offset.set(0, 0);
        } else {
          const image =
            texture.image as {
                width: number;
                height: number;
            };

            const textureAspect =
            image.width / image.height;

          if (
            meshAspect >
            textureAspect
          ) {
            const ratio =
              textureAspect /
              meshAspect;

            texture.repeat.set(
              1,
              ratio
            );

            texture.offset.set(
              0,
              (1 - ratio) / 2
            );
          } else {
            const ratio =
              meshAspect /
              textureAspect;

            texture.repeat.set(
              ratio,
              1
            );

            texture.offset.set(
              (1 - ratio) / 2,
              0
            );
          }
        }

        texture.wrapS =
          THREE.ClampToEdgeWrapping;

        texture.wrapT =
          THREE.ClampToEdgeWrapping;

        texture.needsUpdate = true;
      });

      /**
       * ACTIVE SCREEN
       */
      const safeIndex =
        Math.max(
          0,
          Math.min(
            activeScreen,
            textures.length - 1
          )
        );

      if (
        !screenMatRef.current
      ) {
        screenMatRef.current =
          new THREE.MeshBasicMaterial({
            map: textures[safeIndex],
            toneMapped: false,
          });
      } else {
        screenMatRef.current.map =
          textures[safeIndex];

        screenMatRef.current.needsUpdate =
          true;
      }

      mesh.material =
        screenMatRef.current;
    });
  }, [
    scene,
    textures,
    activeScreen,
    isMobile,
  ]);

  return (
    <group
      rotation={
        isMobile
          ? [0, 0, -Math.PI / 2]
          : [0, 0, 0]
      }
    >
      <primitive
        object={scene}
        {...props}
      />
    </group>
  );
}

useGLTF.preload(
  "assets/models/iphone.glb"
);