import type { PropertyListing, SavedFilterNearby } from '../types';
import {
  formatDistanceKm,
  haversineDistanceKm,
  resolveListingCoords,
} from './listingMap';

export const NEARBY_RADIUS_OPTIONS_KM: ReadonlyArray<number> = [
  1, 2, 3, 5, 10, 20, 50,
];

export const DEFAULT_NEARBY_RADIUS_KM = 5;

export function getListingDistanceFromPointKm(
  listing: Pick<PropertyListing, 'id' | 'reference' | 'neighborhood' | 'city' | 'province'>,
  center: { lat: number; lng: number }
): number {
  const coords = resolveListingCoords(listing);
  return haversineDistanceKm(center, { lat: coords.lat, lng: coords.lng });
}

export function isListingWithinNearby(
  listing: Pick<PropertyListing, 'id' | 'reference' | 'neighborhood' | 'city' | 'province'>,
  nearby: SavedFilterNearby | null | undefined
): boolean {
  if (!nearby || !Number.isFinite(nearby.radiusKm) || nearby.radiusKm <= 0) {
    return true;
  }
  return getListingDistanceFromPointKm(listing, nearby) <= nearby.radiusKm;
}

export function buildNearbyDistanceMap(
  listings: ReadonlyArray<PropertyListing>,
  nearby: SavedFilterNearby | null | undefined
): Map<string, number> {
  const map = new Map<string, number>();
  if (!nearby) return map;
  for (const listing of listings) {
    map.set(listing.id, getListingDistanceFromPointKm(listing, nearby));
  }
  return map;
}

export function formatNearbyBadge(distanceKm: number): string {
  return `A ${formatDistanceKm(distanceKm)}`;
}
