"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { MapPin, MapPinCheck, MapPinOff, Loader2, Search, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

interface LocationData {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

interface LocationInputProps {
  label?: string;
  description?: string;
  value: LocationData;
  onChange: (value: LocationData) => void;
  entityType?: "challenge" | "submission";
  showMap?: boolean;
}

const DEFAULT_CENTER = { lat: 20.5937, lng: 78.9629 }; // India center
const DEFAULT_ZOOM = 5;

export default function LocationInput({
  label = "Location",
  description = "Enter the location manually or use the map",
  value,
  onChange,
  entityType,
  showMap = true,
}: LocationInputProps) {
  const [address, setAddress] = useState(value.address || "");
  const [city, setCity] = useState(value.city || "");
  const [state, setState] = useState(value.state || "");
  const [country, setCountry] = useState(value.country || "India");
  const [latitude, setLatitude] = useState(value.latitude);
  const [longitude, setLongitude] = useState(value.longitude);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(
    value.latitude && value.longitude ? { lat: value.latitude, lng: value.longitude } : DEFAULT_CENTER
  );
  const [mapZoom, setMapZoom] = useState(value.latitude && value.longitude ? 15 : DEFAULT_ZOOM);
  const [selectedMarker, setSelectedMarker] = useState<{ lat: number; lng: number } | null>(
    value.latitude && value.longitude ? { lat: value.latitude, lng: value.longitude } : null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);
  const [searching, setSearching] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const tileLayerRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  // Sync internal state with props
  useEffect(() => {
    setAddress(value.address || "");
    setCity(value.city || "");
    setState(value.state || "");
    setCountry(value.country || "India");
    setLatitude(value.latitude);
    setLongitude(value.longitude);
    if (value.latitude && value.longitude) {
      setMapCenter({ lat: value.latitude, lng: value.longitude });
      setMapZoom(15);
      setSelectedMarker({ lat: value.latitude, lng: value.longitude });
    }
  }, [value]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!showMap || !mapContainerRef.current) return;

    let mapInstance: any = null;
    let tileLayerInstance: any = null;
    let markerInstance: any = null;
    let isMounted = true;

    const initMap = async () => {
      try {
        const L = await import("leaflet");
        
        // Fix default marker icons
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        });

        // Check if component is still mounted and container exists
        if (!isMounted || !mapContainerRef.current) return;

        // Destroy existing map if any (prevents double initialization)
        if (mapRef.current) {
          mapRef.current.off("click");
          mapRef.current.remove();
          mapRef.current = null;
        }

        mapInstance = L.map(mapContainerRef.current!, {
          center: [mapCenter.lat, mapCenter.lng],
          zoom: mapZoom,
          zoomControl: true,
        });

        tileLayerInstance = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(mapInstance);

        mapRef.current = mapInstance;

        // Add existing marker if coordinates exist
        if (selectedMarker) {
          markerInstance = L.marker([selectedMarker.lat, selectedMarker.lng], {
            draggable: true,
          })
            .addTo(mapInstance)
            .bindPopup("Selected location")
            .openPopup();

          markerInstance.on("dragend", (e: any) => {
            const pos = e.target.getLatLng();
            handleMarkerSelect(pos.lat, pos.lng);
          });
        }

        // Click to select location
        mapInstance.on("click", (e: any) => {
          handleMarkerSelect(e.latlng.lat, e.latlng.lng);
        });
      } catch (err) {
        console.error("Map initialization error:", err);
        setMapError("Failed to load map. Please use manual entry.");
      }
    };

    initMap();

    // Cleanup function
    return () => {
      isMounted = false;
      
      if (markerInstance) {
        markerInstance.off("dragend");
        markerInstance.remove();
        markerInstance = null;
      }
      if (tileLayerInstance) {
        tileLayerInstance.remove();
        tileLayerInstance = null;
      }
      if (mapRef.current) {
        mapRef.current.off("click");
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [showMap, mapCenter, mapZoom, selectedMarker]);

  const handleMarkerSelect = useCallback((lat: number, lng: number) => {
    setSelectedMarker({ lat, lng });
    setLatitude(lat);
    setLongitude(lng);
    setMapCenter({ lat, lng });
    setMapZoom(16);

    // Reverse geocode to get address
    reverseGeocode(lat, lng);
  }, []);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      
      if (data.address) {
        const addr = data.address;
        setAddress(addr.road || addr.neighbourhood || addr.suburb || "");
        setCity(addr.city || addr.town || addr.village || "");
        setState(addr.state || "");
        setCountry(addr.country || "India");
      }
    } catch (err) {
      console.error("Reverse geocode error:", err);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
      );
      const data = await response.json();
      setSearchResults(data);
    } catch (err) {
      console.error("Search error:", err);
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleSearchSelect = (result: { display_name: string; lat: string; lon: string }) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setSearchQuery("");
    setSearchResults([]);
    handleMarkerSelect(lat, lng);
  };

  const handleCurrentLocation = async () => {
    if (!navigator.geolocation) {
      setMapError("Geolocation is not supported by your browser");
      return;
    }

    setGettingLocation(true);
    setMapError(null);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        });
      });

      const { latitude: lat, longitude: lng } = position.coords;
      handleMarkerSelect(lat, lng);
      
      if (mapRef.current) {
        mapRef.current.setView([lat, lng], 16);
      }
    } catch (err: any) {
      let errorMessage = "Failed to get location";
      if (err.code === err.PERMISSION_DENIED) {
        errorMessage = "Location permission denied. Please enable location access or enter manually.";
      } else if (err.code === err.POSITION_UNAVAILABLE) {
        errorMessage = "Location information unavailable";
      } else if (err.code === err.TIMEOUT) {
        errorMessage = "Location request timed out";
      }
      setMapError(errorMessage);
    } finally {
      setGettingLocation(false);
    }
  };

  const handleFieldChange = () => {
    const newValue: LocationData = {
      address: address || undefined,
      city: city || undefined,
      state: state || undefined,
      country: country || undefined,
      latitude: latitude ?? undefined,
      longitude: longitude ?? undefined,
    };
    onChange(newValue);
  };

  const clearLocation = () => {
    setAddress("");
    setCity("");
    setState("");
    setCountry("India");
    setLatitude(undefined);
    setLongitude(undefined);
    setSelectedMarker(null);
    setMapCenter(DEFAULT_CENTER);
    setMapZoom(DEFAULT_ZOOM);
    handleFieldChange();
  };

  const hasCoordinates = latitude != null && longitude != null;

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-text-secondary mb-2">
          {label}
        </label>
        <p className="text-xs text-text-muted">{description}</p>
      </div>

      {/* Map Section */}
      {showMap && (
        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-text-primary">Map Location</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCurrentLocation}
                  disabled={gettingLocation}
                  className="gap-2"
                >
                  {gettingLocation ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Getting location...
                    </>
                  ) : (
                    <>
                      <MapPin className="h-4 w-4" />
                      Use My Location
                    </>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearLocation}
                  disabled={!hasCoordinates}
                  className="gap-2 text-text-muted hover:text-error"
                >
                  <MapPinOff className="h-4 w-4" />
                  Clear
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div ref={mapContainerRef} className="h-[350px] w-full" style={{ zIndex: 1 }} />
            
            {/* Search Bar */}
            <div className="absolute top-3 left-3 right-3 z-10" style={{ pointerEvents: "auto" }}>
              <div className="relative max-w-md mx-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    handleSearch(e.target.value);
                  }}
                  placeholder="Search for a place..."
                  className="w-full pl-10 pr-10 py-2.5 bg-white/95 backdrop-blur-sm border border-border-light rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-text-primary"
                />
                {searchQuery && (
                  <button
                    onClick={() => { setSearchQuery(""); setSearchResults([]); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                
                {searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-border-light rounded-xl shadow-lg overflow-hidden z-20">
                    {searchResults.map((result, i) => (
                      <button
                        key={i}
                        onClick={() => handleSearchSelect(result)}
                        className="w-full px-4 py-3 text-left text-sm text-text-secondary hover:bg-bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-text-muted" />
                          <span className="truncate">{result.display_name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              </div>
              
              {mapError && (
                <div className="absolute bottom-3 left-3 right-3 z-10">
                  <div className="bg-error/90 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle className="h-4 w-4" />
                    {mapError}
                  </div>
                </div>
              )}
            </CardContent>
        </Card>
      )}

      {/* Manual Address Fields */}
      <Card>
        <CardHeader>
          <h3 className="font-medium text-text-primary">Address Details</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Street Address"
            value={address}
            onChange={(e) => { setAddress(e.target.value); handleFieldChange(); }}
            placeholder="Street, building, landmark"
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="City / District"
              value={city}
              onChange={(e) => { setCity(e.target.value); handleFieldChange(); }}
              placeholder="City or district"
            />
            <Input
              label="State / Province"
              value={state}
              onChange={(e) => { setState(e.target.value); handleFieldChange(); }}
              placeholder="State or province"
            />
          </div>
          <Input
            label="Country"
            value={country}
            onChange={(e) => { setCountry(e.target.value); handleFieldChange(); }}
            placeholder="Country"
          />
          
          {hasCoordinates && (
            <div className="p-3 bg-bg-muted border border-border-light rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPinCheck className="h-5 w-5 text-success" />
                  <span className="text-sm font-medium text-text-primary">Coordinates Set</span>
                </div>
                <div className="text-xs text-text-muted font-mono">
                  {latitude?.toFixed(6)}, {longitude?.toFixed(6)}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}