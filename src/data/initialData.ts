import type { AvatarPreset, GroupCardData } from '../types';

export const ASSETS = {
  logoUnelmlk: '/assets/logo-unelmlk.png',
  logoPsicologia: '/assets/logo-psicologia-social.png',
  grupoPortada: '/assets/aistudio/IMG-20261122-WA0170_c2dd1120.jpg',
};

export const STANDARD_AVATARS: AvatarPreset[] = Array.from({ length: 20 }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return {
    id: `std-${num}`,
    label: `Ilustración ${i + 1}`,
    imageUrl: `/assets/avatars/std-${num}.png`,
    isVip: false,
  };
});

export const VIP_AVATARS: AvatarPreset[] = Array.from({ length: 5 }, (_, i) => {
  const num = String(i + 1).padStart(2, '0');
  return {
    id: `vip-${num}`,
    label: `Ilustración ${21 + i}`,
    imageUrl: `/assets/avatars/vip-${num}.png`,
    isVip: false,
  };
});

export const ALL_AVATARS: AvatarPreset[] = [...STANDARD_AVATARS, ...VIP_AVATARS];

export const CONOCENOS_GROUPS: GroupCardData[] = [
  {
    id: 'grupo-1',
    groupNumber: 1,
    sectorLabel: 'Calle 23',
    members: [
      { id: 'g1-m1', name: 'Ysamary Silva', photoUrl: '/assets/grupos/g1-m1.jpg' },
      { id: 'g1-m2', name: 'Yushay Camacho', photoUrl: '/assets/grupos/g1-m2.jpg' },
      { id: 'g1-m3', name: 'Mirianny González', photoUrl: '/assets/grupos/g1-m3.jpg' },
      { id: 'g1-m4', name: 'Rocy Cabrita', photoUrl: '/assets/grupos/g1-m4.jpg' },
      { id: 'g1-m5', name: 'Angelis García', photoUrl: '/assets/grupos/g1-m5.jpg' },
      { id: 'g1-m6', name: 'Wileska Brito', photoUrl: '/assets/grupos/g1-m6.jpg' },
    ],
    sectorPhotos: [
      { id: 'g1-s1', caption: 'Grupo 1 en Calle 23 · Recorrido', photoUrl: '/assets/grupos/g1-s1.jpg' },
      { id: 'g1-s2', caption: 'Grupo 1 en Calle 23 · Abordaje', photoUrl: '/assets/grupos/g1-s2.jpg' },
      { id: 'g1-s3', caption: 'Grupo 1 en Calle 23 · Equipo', photoUrl: '/assets/grupos/g1-s3.jpg' },
    ],
  },
  {
    id: 'grupo-2',
    groupNumber: 2,
    sectorLabel: 'Carrera 11',
    members: [
      { id: 'g2-m1', name: 'Leidy Páez', photoUrl: '/assets/grupos/g2-m1.jpg' },
      { id: 'g2-m2', name: 'Cruz Salazar', photoUrl: '/assets/grupos/g2-m2.jpg' },
      { id: 'g2-m3', name: 'Angel Albricio', photoUrl: '/assets/grupos/g2-m3.jpg' },
      { id: 'g2-m4', name: 'Verónica Ordóñez', photoUrl: '/assets/grupos/g2-m4.jpg' },
      { id: 'g2-m5', name: 'Dayangela Castillo', photoUrl: '/assets/grupos/g2-m5.jpg' },
      { id: 'g2-m6', name: 'Angelica Márquez', photoUrl: '/assets/grupos/g2-m6.jpg' },
    ],
    sectorPhotos: [
      { id: 'g2-s1', caption: 'Grupo 2 en Carrera 11 · Recorrido', photoUrl: '/assets/grupos/g2-s1.jpg' },
      { id: 'g2-s2', caption: 'Grupo 2 en Carrera 11 · Equipo', photoUrl: '/assets/grupos/g2-s2.jpg' },
    ],
  },
  {
    id: 'grupo-3',
    groupNumber: 3,
    sectorLabel: 'Carrera 14',
    members: [
      { id: 'g3-m1', name: 'Michelle Cauro', photoUrl: '/assets/grupos/g3-m1.jpg' },
      { id: 'g3-m2', name: 'Migerlys Garrido', photoUrl: '/assets/grupos/g3-m2.jpg' },
      { id: 'g3-m3', name: 'Anyimar Antuna', photoUrl: '/assets/grupos/g3-m3.jpg' },
      { id: 'g3-m4', name: 'Natasha Parra', photoUrl: '/assets/grupos/g3-m4.jpg' },
      { id: 'g3-m5', name: 'Nathaly Rivero', photoUrl: '/assets/grupos/g3-m5.jpg' },
      { id: 'g3-m6', name: 'Camila Camacho', photoUrl: '/assets/grupos/g3-m6.jpg' },
    ],
    sectorPhotos: [
      { id: 'g3-s1', caption: 'Grupo 3 en Carrera 14 · Abordaje', photoUrl: '/assets/grupos/g3-s1.jpg' },
    ],
  },
  {
    id: 'grupo-4',
    groupNumber: 4,
    sectorLabel: 'Perimetral y Francisco de Miranda',
    members: [
      { id: 'g4-m1', name: 'Silvia Lugo', photoUrl: '/assets/grupos/g4-m1.jpg' },
      { id: 'g4-m2', name: 'Luisana García', photoUrl: '/assets/grupos/g4-m2.jpg' },
      { id: 'g4-m3', name: 'Valeria Timaure', photoUrl: '/assets/grupos/g4-m3.jpg' },
      { id: 'g4-m4', name: 'María Trejo', photoUrl: '/assets/grupos/g4-m4.jpg' },
      { id: 'g4-m5', name: 'Elvis Majano', photoUrl: '/assets/grupos/g4-m5.jpg' },
    ],
    sectorPhotos: [],
  },
  {
    id: 'grupo-5',
    groupNumber: 5,
    sectorLabel: 'El Goajiro',
    members: [
      { id: 'g5-m1', name: 'Liscar Silva', photoUrl: '/assets/grupos/g5-m1.jpg' },
      { id: 'g5-m2', name: 'María Silva', photoUrl: '/assets/grupos/g5-m2.jpg' },
      { id: 'g5-m3', name: 'Mariana Salazar', photoUrl: '/assets/grupos/g5-m3.jpg' },
      { id: 'g5-m4', name: 'Guillermo Delgado', photoUrl: '/assets/grupos/g5-m4.jpg' },
      { id: 'g5-m5', name: 'Orianny Roca', photoUrl: '/assets/grupos/g5-m5.jpg' },
    ],
    sectorPhotos: [
      { id: 'g5-s1', caption: 'Grupo 5 en El Goajiro · Equipo', photoUrl: '/assets/grupos/g5-s1.jpg' },
    ],
  },
];
