export interface User {
  id_utilisateur: number;
  nom: string;
  prenom: string | null;
  mail: string;
  telephone: string | null;
  date_naissance: string | null;
  matricule_aeroport: number | null;
  nom_compagnie: string | null;
  id_role: number;
  iata_aeroport: string | null;
}

export type UserRole = "client" | "compagnie" | "aeroport";

export function getUserRole(user: User): UserRole {
  if (user.nom_compagnie !== null) return "compagnie";
  if (user.iata_aeroport !== null) return "aeroport";
  return "client";
}

export interface Airport {
  iata: string;
  nom: string | null;
  ville: string | null;
  pays: string | null;
}

export interface Flight {
  id_billet_reference: number;
  places_disponibles: number;
  prix: number;
  classe: string | null;
  avion: string | null;
  bilan_carbone: number | null;
  date_heure_depart: string;
  date_heure_arrivee: string;
  iata_depart: string;
  aeroport_depart: string | null;
  ville_depart: string | null;
  iata_arrivee: string;
  aeroport_arrivee: string | null;
  ville_arrivee: string | null;
  compagnie: string | null;
}

export interface Seat {
  id_billet: number;
  num_siege: string;
}

export interface Ticket {
  id_billet: number;
  num_siege: string;
  prix: number;
  classe: string | null;
  date_heure_depart: string;
  date_heure_arrivee: string;
  avion: string | null;
  est_valide: boolean;
  bilan_carbone: number | null;
  vendu: boolean;
  remboursement: "en_cours" | "effectue" | null;
  statut_validation: "en_attente" | "valide" | "revoque" | "annule";
  iata_depart: string;
  aeroport_depart: string | null;
  ville_depart: string | null;
  iata_arrivee: string;
  aeroport_arrivee: string | null;
  ville_arrivee: string | null;
  compagnie: string | null;
}

export interface CartTicket {
  id_billet: number;
  num_siege: string;
  prix: number;
  classe: string | null;
  avion: string | null;
  date_heure_depart: string;
  date_heure_arrivee: string;
  iata_depart: string;
  ville_depart: string | null;
  iata_arrivee: string;
  ville_arrivee: string | null;
  compagnie: string | null;
  expire_le: string;
}

export interface Cart {
  billets: CartTicket[];
  total_centimes: number;
  total: number;
  devise: "EUR";
  expire_le: string | null;
}

export interface PaymentIntent {
  payment_intent_id: string;
  client_secret: string;
  cle_publique: string | null;
  montant_centimes: number;
  montant: number;
  devise: string;
  billets: number[];
}

export type PaymentConfirmation =
  | { statut: "paye"; billets: Ticket[] }
  | { statut: "en_cours" }
  | { statut: "rembourse"; erreur: string };

export interface SearchCriteria {
  depart: Airport | null;
  arrivee: Airport | null;
  date: string;
  classe: string;
  voyageurs: number;
}
