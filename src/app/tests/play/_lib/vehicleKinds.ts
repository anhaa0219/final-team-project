import { makeCar, type BodyType, type CarView } from '@/app/tests/play/_lib/carModel';
import { makeMotorcycle } from '@/app/tests/play/_lib/motorcycle';
import {
  makeArticulatedBus,
  makeTanker,
  makeTractor,
  makeVan,
} from '@/app/tests/play/_lib/specialVehicles';
import { makeBus, makeTruck } from '@/app/tests/play/_lib/vehicles';
import type { CarType, Passenger } from '@/app/tests/_lib/types';

const BUILDERS: Record<Exclude<CarType, BodyType | 'moto'>, (color: string) => CarView> = {
  truck: makeTruck,
  bus: makeBus,
  tanker: makeTanker,
  van: makeVan,
  artbus: makeArticulatedBus,
  tractor: makeTractor,
};

// Тээврийн хэрэгслийн төрлөөр нь зөв загварыг сонгоно
export function makeVehicle(color: string, type: CarType = 'sedan', passenger?: Passenger) {
  if (type === 'moto') return makeMotorcycle(color, passenger);
  if (type === 'sedan' || type === 'hatch' || type === 'suv') return makeCar(color, type);
  return BUILDERS[type](color);
}
