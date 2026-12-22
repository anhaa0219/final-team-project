import { z } from 'zod';
import { SIGNS } from '@/lib/questions/signCatalog';
import type { SignType as SignName } from '@/lib/questions/types';

// JSON сан дахь 3D үзэгдлийн бүтцийг types.ts-ийн Scene-тэй ижил байлгаж шалгана
const Point = z.tuple([z.number(), z.number()]);
const PathStep = z.union([Point, z.object({ q: Point, to: Point })]);
const Signal = z.enum(['left', 'right', 'hazard']);
const Face = z.enum(['south', 'north', 'east', 'west']);
const Light = z.enum(['red', 'yellow', 'green']);
const SIGN_KEYS = ['pedWarn', 'straightRight', 'straightLeft', ...Object.keys(SIGNS)] as [
  SignName,
  ...SignName[],
];
const SignType = z.enum(SIGN_KEYS);

const Motion = z.object({
  path: z.array(PathStep),
  speed: z.number().optional(),
  delay: z.number().optional(),
  signal: Signal.optional(),
  reverse: z.boolean().optional(),
});

const Actor = Motion.extend({
  beam: z.enum(['low', 'high']).optional(),
  rearSign: z.string().optional(),
  id: z.string(),
  kind: z.enum(['car', 'police', 'ped']),
  color: z.string(),
  carType: z
    .enum([
      'sedan',
      'suv',
      'hatch',
      'truck',
      'bus',
      'moto',
      'tanker',
      'van',
      'artbus',
      'tractor',
      'train',
    ])
    .optional(),
  label: z.string().optional(),
  y: z.number().optional(),
  stroller: z.boolean().optional(),
  passenger: z.enum(['helmet', 'bare']).optional(),
  beacon: z.enum(['police', 'blue', 'yellow', 'green']).optional(),
  answer: Motion.optional(),
});

const Mark = z.union([
  z.object({
    type: z.literal('cover'),
    z0: z.number(),
    z1: z.number(),
    surface: z.literal('dirt').optional(),
  }),
  z.object({
    type: z.enum(['solid', 'dashed']),
    x: z.number(),
    z0: z.number(),
    z1: z.number(),
    flash: z.boolean().optional(),
    color: z.string().optional(),
  }),
  z.object({
    type: z.literal('paint'),
    art: z.enum([
      'text',
      'zebra',
      'across',
      'dashedAcross',
      'teeth',
      'hatch',
      'zigzag',
      'triangle',
      'box',
      'checker',
    ]),
    x: z.number(),
    z: z.number(),
    w: z.number(),
    d: z.number(),
    y: z.number().optional(),
    text: z.string().optional(),
    color: z.string().optional(),
    angle: z.number().optional(),
  }),
  z.object({
    type: z.literal('median'),
    x: z.number(),
    width: z.number(),
    z0: z.number(),
    z1: z.number(),
  }),
]);

const Camera = z.union([
  z.object({ driver: z.string() }),
  z.object({
    pos: z.tuple([z.number(), z.number(), z.number()]),
    look: z.tuple([z.number(), z.number(), z.number()]),
  }),
]);

const Prop = z.enum([
  'cone',
  'warning',
  'barrier',
  'island',
  'busStop',
  'fuel',
  'shop',
  'school',
  'yard',
]);

const Place = z.union([
  z.object({
    type: z.enum(['street', 'roundabout', 'overpass', 'tunnel', 'country']),
  }),
  z.object({ type: z.literal('motorway'), gap: z.boolean().optional() }),
  z.object({ type: z.literal('townEdge'), entering: z.boolean().optional() }),
  z.object({ type: z.literal('bridge'), narrow: z.boolean().optional() }),
  z.object({
    type: z.literal('railway'),
    barrier: z.enum(['open', 'closing', 'closed']).optional(),
    lights: z.enum(['off', 'red']).optional(),
  }),
]);

export const SceneSchema = z.object({
  night: z.boolean().optional(),
  place: Place.optional(),
  camera: Camera,
  actors: z.array(Actor),
  loop: z.number().optional(),
  marks: z.array(Mark).optional(),
  signs: z
    .array(
      z.object({
        type: SignType,
        x: z.number(),
        z: z.number(),
        face: Face,
        below: SignType.optional(),
        label: z.string().optional(),
        over: z.boolean().optional(),
      }),
    )
    .optional(),
  arrows: z
    .array(
      z.object({
        path: z.array(PathStep),
        color: z.string(),
        phase: z.enum(['situation', 'answer']),
        label: z.string().optional(),
      }),
    )
    .optional(),
  props: z.array(z.object({ type: Prop, x: z.number(), z: z.number() })).optional(),
  officer: z
    .object({
      x: z.number(),
      z: z.number(),
      face: Face.optional(),
      pose: z.enum(['forward', 'sides', 'up', 'down', 'point']).optional(),
    })
    .optional(),
  light: z
    .object({ ns: Light, ew: Light, nsArrow: z.enum(['left', 'right']).optional() })
    .optional(),
});

export const BankItemSchema = z.object({
  id: z.string(),
  q: z.string().min(1),
  o: z.array(z.string().min(1)).min(2),
  a: z.number().int().min(0),
  e: z.string().min(1),
  r: z.string().optional(),
  tip: z.string().optional(),
  scene: SceneSchema.optional(),
  // зөвхөн тэмдэг харуулах асуулт: тэмдэг эсвэл [тэмдэг, доод нэмэлт хавтан]
  gallery: z.array(z.union([SignType, z.tuple([SignType, SignType])])).optional(),
});

export type BankItem = z.infer<typeof BankItemSchema>;
