import orgaosList from '../../../prisma/organs.json';
import { filterOrgaos } from './filterOrgaos';

console.log('Total de órgãos:', orgaosList.length);
console.log('Órgãos filtrados:', filterOrgaos(orgaosList));
