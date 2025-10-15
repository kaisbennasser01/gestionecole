import { Director } from '../models/director';

export interface School {
  nomEcoleFr: string;
  nomEcoleAr?: string;
  adresseFr?: string;
  adresseAr?: string;
  villeFr?: string;
  villeAr?: string;
  codePostal?: number;
  dependanceFr?: string;
  dependanceAr?: string;
  delegationFr?: string;
  delegationAr?: string;
  telecole?: string;  
  email?: string; 

  fax?: number;
    signature?: string | null | undefined; // Explicitly allow null and undefined

  logoFr?: string | null | undefined; // Explicitly allow null and undefined
  logoAr?: string | null | undefined; // Explicitly allow null and undefined
  directors?: Director[];
}