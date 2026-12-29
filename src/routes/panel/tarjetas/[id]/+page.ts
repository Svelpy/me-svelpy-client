import type { PageLoad } from './$types';
import { cargarTarjetaYCuenta } from './cargar';

export const load: PageLoad = ({ params }) => ({ editor: cargarTarjetaYCuenta(params.id) });
