'use client';
import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DoubleSide,
  ImageLoader,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
} from 'three';
import { useSurface } from '@/components/scene/useSurface';
import type { LiveMood } from '../atmosphere/atmosphere';
import { context2d, makeCanvas, paintFacade, type FacadeCanvases } from './facadeArt';
import { leafTexture } from './leafArt';
import { SHOP_STRIPS } from './shopList';
import { paintStorefront } from './storefrontArt';

const WALLS = ['red_brick_03', 'beige_wall_002', 'concrete'].map(
  (name) => `/textures/city/${name}_diff_1k.jpg`,
);
const SNOW = new Color('#eef2f6');
const scratch = new Color();

function texture(canvas: HTMLCanvasElement, isColor: boolean): Texture {
  const map = new CanvasTexture(canvas);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.anisotropy = 8;
  if (isColor) map.colorSpace = SRGBColorSpace;
  return map;
}

function surfaceMaterial({ color, glow, rough }: FacadeCanvases, metalness = 0) {
  return new MeshStandardMaterial({
    map: texture(color, true),
    emissiveMap: texture(glow, true),
    emissive: '#ffffff',
    emissiveIntensity: 0,
    roughnessMap: texture(rough, false),
    roughness: 1,
    metalness,
  });
}

/**
 * A facade painted per building: the vertex colour tints only the wall, read from the red
 * channel of the roughness map, so windows keep their glass colour.
 */
function tintedFacade(canvases: FacadeCanvases, metalness: number) {
  const material = surfaceMaterial(canvases, metalness);
  material.vertexColors = true;
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#ifdef USE_COLOR
        float wallMask = texture2D( roughnessMap, vRoughnessMapUv ).r;
        diffuseColor.rgb *= mix( vec3( 1.0 ), vColor.rgb, wallMask );
      #endif`,
    );
  };
  material.customProgramCacheKey = () => 'tinted-facade';
  return material;
}

/** A soft round light blob, for lamp glows and the pools of light they throw on the road. */
function glowTexture(inner: string) {
  const canvas = makeCanvas(128, 128);
  const context = context2d(canvas);
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.35, 'rgba(255,190,120,0.35)');
  gradient.addColorStop(1, 'rgba(255,170,90,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
}

export type CityMaterials = ReturnType<typeof useCityMaterials>;

/** Every material the street uses, built once from the wall photos and canvas paintings. */
export function useCityMaterials() {
  const walls = useLoader(ImageLoader, WALLS);
  const pavement = useSurface('pavement', 2, 27);
  return useMemo(() => {
    const facades = [0, 1, 2, 3].map((style) =>
      tintedFacade(paintFacade(style, walls[style] ?? null), style === 3 ? 0.35 : 0),
    );
    const shops = Array.from({ length: SHOP_STRIPS }, (_, variant) =>
      surfaceMaterial(paintStorefront(variant, walls[2])),
    );
    const sidewalk = new MeshStandardMaterial({ ...pavement, color: '#b9b4ab' });
    return {
      facades,
      shops,
      sidewalk,
      sidewalkBase: sidewalk.color.clone(),
      curb: new MeshStandardMaterial({ color: '#9c9890', roughness: 0.85 }),
      metal: new MeshStandardMaterial({ color: '#33373c', roughness: 0.45, metalness: 0.6 }),
      lampHead: new MeshStandardMaterial({ color: '#2b2d30', emissive: '#ffd6a0' }),
      paint: new MeshStandardMaterial({ color: '#e8e6df', roughness: 0.7 }),
      bark: new MeshStandardMaterial({ color: '#4a3b2e', roughness: 0.95 }),
      crown: new MeshStandardMaterial({
        map: leafTexture(),
        color: '#4f8a2e',
        roughness: 0.8,
        alphaTest: 0.45,
        side: DoubleSide,
        vertexColors: true,
      }),
      glow: new SpriteMaterial({
        map: glowTexture('rgba(255,236,200,1)'),
        blending: AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
      pool: new MeshBasicMaterial({
        map: glowTexture('rgba(255,214,160,0.9)'),
        blending: AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    };
  }, [walls, pavement]);
}

/** Night lights, wet shine and snow cover — called every frame with the blended mood. */
export function updateCityMaterials(materials: CityMaterials, mood: LiveMood) {
  const { night, foliage, leaves } = mood.city;
  const { wet, snowCover } = mood.fx;
  materials.facades.forEach((material) => (material.emissiveIntensity = night * 1.35));
  materials.shops.forEach((material) => (material.emissiveIntensity = 0.12 + night * 1.6));
  materials.lampHead.emissiveIntensity = 0.1 + night * 6;
  materials.glow.opacity = night * 0.9;
  materials.pool.opacity = night * (0.35 + wet * 0.35);
  materials.sidewalk.roughness = 1 - wet * 0.6;
  scratch.copy(materials.sidewalkBase).multiplyScalar(1 - wet * 0.4);
  materials.sidewalk.color.copy(scratch).lerp(SNOW, snowCover * 0.92);
  materials.curb.color.set('#9c9890').lerp(SNOW, snowCover * 0.9);
  materials.crown.color.copy(foliage);
  // Leaves drop (alpha cut-off rises) in autumn → winter and grow back in spring.
  materials.crown.alphaTest = 1 - Math.min(1, leaves * 1.8) * 0.65;
  materials.crown.visible = leaves > 0.02;
}
