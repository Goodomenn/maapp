

import mapboxgl from 'mapbox-gl';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const MAPBOX_TOKEN = process.env.REACT_APP_MAPBOX_TOKEN;

const MekelleMap = () => {
  const mapContainer = useRef(null);

  useEffect(() => {
    mapboxgl.accessToken = MAPBOX_TOKEN;
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/satellite-streets-v11',
      center: [13.476035, 39.483780], // Mekelle, Ethiopia
      zoom: 16
    });

    // Add search control with suggestions
    const geocoder = new MapboxGeocoder({
      accessToken: mapboxgl.accessToken,
      mapboxgl: mapboxgl,
      proximity: {
        longitude: 13.476035,
        latitude: 39.483780
      },
      placeholder: 'Search for places'
    });
    map.addControl(geocoder, 'top-left');

    map.addControl(new mapboxgl.NavigationControl());
    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserLocation: true,
      showAccuracyCircle: true // show accuracy circle for better UX
    });
    map.addControl(geolocate);
    map.on('load', () => {
      geolocate.trigger();
    });

    // Store path coordinates
    let pathCoords = [];

    // Add a source and layer for the path
    map.on('load', () => {
      map.addSource('user-path', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: []
          }
        }
      });
      map.addLayer({
        id: 'user-path-layer',
        type: 'line',
        source: 'user-path',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#ff0000',
          'line-width': 4
        }
      });
    });

    // Listen for geolocate events and update path
    map.on('geolocate', (e) => {
      const { longitude, latitude } = e.coords;
      pathCoords.push([longitude, latitude]);
      if (map.getSource('user-path')) {
        map.getSource('user-path').setData({
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: pathCoords
          }
        });
      }
    });
  }, []);

  return (
    <div style={{ inlineSize: '100%', blockSize: '100vh' }} ref={mapContainer} />
  );
};

export default MekelleMap;
