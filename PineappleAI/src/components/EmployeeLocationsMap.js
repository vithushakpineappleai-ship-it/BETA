import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import IndiaIcon from '../assets/icons/india.png';
import SriLankaIcon from '../assets/icons/map.png';

const EmployeeLocationsMap = () => {
  const mapRef = useRef(null);

  // 🌍 All Employee Locations
  const locations = [
    // Sri Lanka
    { lat: 9.6615, lng: 80.0255, name: 'Jaffna, Sri Lanka', employees: 12, country: 'Sri Lanka', type: 'hub' },
    { lat: 7.7472, lng: 81.6924, name: 'Batticaloa, Sri Lanka', employees: 8, country: 'Sri Lanka', type: 'office' },
    { lat: 7.2975, lng: 81.6820, name: 'Ampara, Sri Lanka', employees: 7, country: 'Sri Lanka', type: 'office' },
    { lat: 6.9271, lng: 79.8612, name: 'Colombo, Sri Lanka', employees: 15, country: 'Sri Lanka', type: 'hub' },

    // India
    { lat: 13.0827, lng: 80.2707, name: 'Chennai, India', employees: 10, country: 'India', type: 'office' },
    { lat: 12.9716, lng: 77.5946, name: 'Bangalore, India', employees: 14, country: 'India', type: 'hub' },

    // UK
    { lat: 51.5074, lng: -0.1278, name: 'London, UK', employees: 6, country: 'UK', type: 'office' },

    // Singapore
    { lat: 1.3521, lng: 103.8198, name: 'Singapore', employees: 9, country: 'Singapore', type: 'hub' }
  ];

  // 🌏 Country marker summary
  const countryMarkers = [
    { lat: 7.8731, lng: 80.7718, country: 'Sri Lanka', totalEmployees: 42, locations: 4 },
    { lat: 13.0827, lng: 78.7717, country: 'India', totalEmployees: 24, locations: 2 },
    { lat: 51.5074, lng: -0.1278, country: 'UK', totalEmployees: 6, locations: 1 },
    { lat: 1.3521, lng: 103.8198, country: 'Singapore', totalEmployees: 9, locations: 1 }
  ];

  // 🟢 Country marker icon
  const createCountryIcon = () => L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="width:30px;height:40px;cursor:pointer;transition:transform 0.2s ease;
                  filter:drop-shadow(0 3px 6px rgba(0,0,0,0.3));">
        <svg width="30" height="40" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20c0-6.627-5.373-12-12-12z" fill="#27ae60"/>
          <circle cx="12" cy="12" r="4" fill="white"/>
        </svg>
      </div>
    `,
    iconSize: [30, 40],
    iconAnchor: [15, 40]
  });

  // 🟢 District marker icon
  const createDistrictIcon = () => L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="width:24px;height:32px;cursor:pointer;transition:transform 0.2s ease;
                  filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
        <svg width="24" height="32" viewBox="0 0 24 32" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20c0-6.627-5.373-12-12-12z" fill="#27ae60"/>
          <circle cx="12" cy="12" r="3" fill="white"/>
        </svg>
      </div>
    `,
    iconSize: [24, 32],
    iconAnchor: [12, 32]
  });

  // 🧹 Clear existing markers
  const clearMarkers = () => {
    if (!mapRef.current) return;
    const markers = mapRef.current._markers || [];
    markers.forEach(marker => mapRef.current.removeLayer(marker));
    mapRef.current._markers = [];
  };

  // 📍 Add country markers
  const addCountryMarkers = () => {
    if (!mapRef.current) return;
    clearMarkers();
    countryMarkers.forEach(country => {
      const marker = L.marker([country.lat, country.lng], { icon: createCountryIcon() })
        .bindPopup(`
          <div class="custom-popup">
            <h3>${country.country}</h3>
            <div class="employee-count">${country.totalEmployees} employees • ${country.locations} locations</div>
          </div>
        `)
        .addTo(mapRef.current);

      marker.on('click', () => {
        if (country.country === 'India') focusOnIndia();
        else if (country.country === 'Sri Lanka') focusOnSriLanka();
        else if (country.country === 'UK') focusOnUK();
        else if (country.country === 'Singapore') focusOnSingapore();
      });

      mapRef.current._markers.push(marker);
    });
  };

  // 📍 Add district-level markers
  const addDistrictMarkers = (locationsToShow) => {
    if (!mapRef.current) return;
    clearMarkers();
    locationsToShow.forEach(location => {
      const marker = L.marker([location.lat, location.lng], { icon: createDistrictIcon() })
        .bindPopup(`
          <div class="custom-popup">
            <h3>${location.name}</h3>
            ${location.type === 'hub' ? '<p><strong>Regional Hub</strong></p>' : '<p>Office</p>'}
            <div class="employee-count">${location.employees} employees</div>
          </div>
        `)
        .addTo(mapRef.current);
      mapRef.current._markers.push(marker);
    });
  };

  // 🎯 Focus functions
  const focusOnGlobal = () => {
    const allLocations = locations;
    const bounds = L.latLngBounds(allLocations.map(loc => [loc.lat, loc.lng]));
    mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    addCountryMarkers();
  };

  const focusOnIndia = () => {
    const indiaLocations = locations.filter(loc => loc.country === 'India');
    const bounds = L.latLngBounds(indiaLocations.map(loc => [loc.lat, loc.lng]));
    mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    addDistrictMarkers(indiaLocations);
  };

  const focusOnSriLanka = () => {
    const sriLankaLocations = locations.filter(loc => loc.country === 'Sri Lanka');
    const bounds = L.latLngBounds(sriLankaLocations.map(loc => [loc.lat, loc.lng]));
    mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    addDistrictMarkers(sriLankaLocations);
  };

  const focusOnUK = () => {
    const ukLocations = locations.filter(loc => loc.country === 'UK');
    mapRef.current.setView([51.5074, -0.1278], 10);
    addDistrictMarkers(ukLocations);
  };

  const focusOnSingapore = () => {
    const singaporeLocations = locations.filter(loc => loc.country === 'Singapore');
    mapRef.current.setView([1.3521, 103.8198], 11);
    addDistrictMarkers(singaporeLocations);
  };

  // 🗺️ Map setup
  useEffect(() => {
    const mapContainer = document.getElementById('map');
    if (!mapContainer) return console.error('Map container not found');

    const map = L.map(mapContainer, { center: [25, 55], zoom: 3, minZoom: 2, maxZoom: 15 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map);

    const style = document.createElement('style');
    style.textContent = `
      .leaflet-container { background-color: #fff !important; }
      .leaflet-tile-pane { filter: grayscale(100%) brightness(85%) contrast(120%); }

      .custom-popup .leaflet-popup-content-wrapper {
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(8px);
        padding: 0;
        transition: all 0.2s ease-in-out;
      }

      .custom-popup .leaflet-popup-content {
        margin: 0;
        padding: 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
      }

      .custom-popup h3 {
        margin: 0 0 8px 0;
        font-size: 1.2rem;
        font-weight: 600;
        color: #1a1a1a;
      }

      .custom-popup p {
        margin: 0 0 8px 0;
        font-size: 0.9rem;
        color: #4a4a4a;
      }

      .custom-popup .employee-count {
        font-size: 0.95rem;
        color: #27ae60;
        font-weight: 500;
        background: rgba(39, 174, 96, 0.1);
        padding: 4px 8px;
        border-radius: 6px;
        display: inline-block;
      }
    `;
    document.head.appendChild(style);

    mapRef.current = map;

    map.on('zoomend moveend', () => {
      const zoom = map.getZoom();
      if (zoom >= 6) {
        if (map.getBounds().intersects(L.latLngBounds([5.9, 79.6], [9.8, 81.9]))) {
          addDistrictMarkers(locations.filter(loc => loc.country === 'Sri Lanka'));
        } else if (map.getBounds().intersects(L.latLngBounds([8, 68], [37, 97]))) {
          addDistrictMarkers(locations.filter(loc => loc.country === 'India'));
        } else if (map.getBounds().intersects(L.latLngBounds([50, -1], [52, 1]))) {
          addDistrictMarkers(locations.filter(loc => loc.country === 'UK'));
        } else if (map.getBounds().intersects(L.latLngBounds([1.2, 103.6], [1.5, 104.0]))) {
          addDistrictMarkers(locations.filter(loc => loc.country === 'Singapore'));
        }
      } else {
        addCountryMarkers();
      }
    });

    addCountryMarkers();

    return () => {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, []);

  return (
    <div className="employee-locations-section">
      <div className="map-container">
        <div id="map" style={{ height: '600px' }}></div>
        <div className="controls">
          <button className="control-btn" onClick={focusOnGlobal} title="View Global">🌍</button>
          <button className="control-btn" onClick={focusOnSriLanka} title="Focus Sri Lanka">
            <img src={SriLankaIcon} alt="Focus Sri Lanka" width={28} height={28} />
          </button>
          <button className="control-btn" onClick={focusOnIndia} title="Focus India">
            <img src={IndiaIcon} alt="Focus India" width={28} height={28} />
          </button>
          <button className="control-btn" onClick={focusOnUK} title="Focus UK">🇬🇧</button>
          <button className="control-btn" onClick={focusOnSingapore} title="Focus Singapore">🇸🇬</button>
        </div>
      </div>

      <div className="legend">
        <div className="legend-item">
          <svg width="20" height="26" viewBox="0 0 24 32">
            <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20c0-6.627-5.373-12-12-12z" fill="#27ae60"/>
            <circle cx="12" cy="12" r="4" fill="white"/>
          </svg>
          <span>Country Office</span>
        </div>
        <div className="legend-item">
          <svg width="16" height="21" viewBox="0 0 24 32">
            <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20c0-6.627-5.373-12-12-12z" fill="#27ae60"/>
            <circle cx="12" cy="12" r="3" fill="white"/>
          </svg>
          <span>District Location</span>
        </div>
        <div className="legend-item">
          <span>🔍 Zoom in to see district locations</span>
        </div>
      </div>
    </div>
  );
};

export default EmployeeLocationsMap;