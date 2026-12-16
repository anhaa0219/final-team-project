// Бүлэг 10 — тойруу замд эгнээгээ барих: эргэлтийг эсрэг урсгалын эгнээгээр огтолж болохгүй.
import { REASON } from '../common';
import { sBend } from '../tiles';
import type { SimLevel } from '../types';

export const BENDS: SimLevel[] = [
  {
    chapter: 10,
    limitKmh: 60,
    id: '10.21',
    position: 21,
    title: 'Тойрууг огтолж болохгүй',
    task: 'Зам баруун, дараа нь зүүн тийш тойруулна. Зүүн тийш тойруулахдаа эргэлтийг шулуун болгох гэж эсрэг урсгалын эгнээгээр бүү огтол: эгнээндээ барьж тойр.',
    law: {
      clause: null,
      text: 'Тойруу замд эргэлтийн радиусыг шулуун болгох зорилгоор эсрэг урсгалын эгнээ рүү гарахыг хориглоно. Тээврийн хэрэгсэл зорчих хэсгийн баруун талыг баримтлан явна.',
    },
    tiles: sBend(3, 4),
    player: { at: [0, 0], dir: 'n', turns: ['right', 'left'] },
    flawRoute: { pass: [150, 262] },
    rules: [],
    flaw: 'cutBend',
    flawReason: REASON.oncoming,
    questions: ['10.12'],
  },
];
