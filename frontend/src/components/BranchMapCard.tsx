import React, { useState } from "react";
import { BranchInfo } from "../content";
import { GoogleMapsIcon } from "./BrandIcons";
import { ExternalLink, MapPin } from "lucide-react";

interface BranchMapCardProps {
  branch:
    | BranchInfo
    | {
        id?: string;
        name: string;
        displayLabel?: string;
        address: string;
        mapLat: number;
        mapLng: number;
        mapLink: string;
        mapEmbedUrl?: string;
      };
  clickToOpen?: boolean;
  className?: string;
}

export const BranchMapCard: React.FC<BranchMapCardProps> = ({
  branch,
  clickToOpen = true,
  className = "",
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const displayName = branch.displayLabel || branch.name;
  const searchName =
    branch.id === "Bharti Vidyapeeth"
      ? "Genius Champ's Pre School N Day care Bharti Vidyapeeth Katraj Pune"
      : "Genius Champ's Pre-School Datta Nagar Ambegaon Pune";
  const embedUrl = branch.mapEmbedUrl?.trim()
    ? branch.mapEmbedUrl.trim()
    : `https://maps.google.com/maps?q=${encodeURIComponent(searchName)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className={`branch-map-card ${className}`}>
      {/* Loading Skeleton */}
      {isLoading && !hasError && (
        <div className="branch-map-card__skeleton" aria-hidden="true">
          <div className="branch-map-card__skeleton-content">
            <GoogleMapsIcon size={30} />
            <span>Loading map...</span>
          </div>
        </div>
      )}

      {/* Fallback card if iframe fails or is blocked */}
      {hasError ? (
        <div className="branch-map-card__fallback">
          <div className="branch-map-card__fallback-icon">
            <MapPin size={32} color="var(--coral, #ff6b6b)" />
          </div>
          <h4 className="branch-map-card__fallback-title">{displayName}</h4>
          <p className="branch-map-card__fallback-address">{branch.address}</p>
          <div className="branch-map-card__fallback-coords">
            Coordinates: {branch.mapLat}, {branch.mapLng}
          </div>
          <a
            href={branch.mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="branch-map-card__fallback-button"
          >
            <GoogleMapsIcon size={18} /> Open in Google Maps
          </a>
        </div>
      ) : (
        <>
          <iframe
            key={`${branch.mapLat}-${branch.mapLng}`}
            src={embedUrl}
            title={`Map of the ${displayName} branch`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="branch-map-card__iframe"
            onLoad={() => setIsLoading(false)}
            onError={() => {
              setIsLoading(false);
              setHasError(true);
            }}
          />

          {clickToOpen && (
            <a
              href={branch.mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="branch-map-card__overlay"
              aria-label={`Open map of ${displayName} in Google Maps`}
              title="Click anywhere to open in Google Maps"
            />
          )}
        </>
      )}
    </div>
  );
};

export default BranchMapCard;
