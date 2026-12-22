import { makeCar, type BodyType, type CarView } from '@/lib/scene/carModel';
import { makeMotorcycle } from '@/lib/scene/motorcycle';
import {
  makeArticulatedBus,
  makeTanker,
  makeTractor,
  makeTrain,
  makeVan,
} from '@/lib/scene/specialVehicles';
import { makeCityBus } from '@/lib/scene/cityBus';
import { makeTruck } from '@/lib/scene/vehicles';
import type { CarType, Passenger } from '@/lib/questions/types';

const BUILDERS: Record<Exclude<CarType, BodyType | 'moto'>, (color: string) => CarView> = {
  truck: makeTruck,
  bus: makeCityBus,
  tanker: makeTanker,
  van: makeVan,
  artbus: makeArticulatedBus,
  tractor: makeTractor,
  train: makeTrain,
};

// Тээврийн хэрэгслийн төрлөөр нь зөв загварыг сонгоно
export function makeVehicle(color: string, type: CarType = 'sedan', passenger?: Passenger) {
  if (type === 'moto') return makeMotorcycle(color, passenger);
  if (type === 'sedan' || type === 'hatch' || type === 'suv') return makeCar(color, type);
  return BUILDERS[type](color);
}
