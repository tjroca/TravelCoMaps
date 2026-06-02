// Import base map
mapboxgl.accessToken = MAPBOX_TOKEN;
const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/tjx0/cmd65kkc400ek01s8huyy291a",
    center: [-65.12, 21.64],
    zoom: 2.2
});

map.on("load", () => {
    map.addSource("places", {
        "type": "geojson",
        "data": `/data/output.geojson?ts=${Date.now()}`
    });

    // Load local images
    map.loadImage("/icons/restaurant-11.svg", (error, image) => {
        if (error) throw error;
        map.addImage("restaurant-11", image);
    });

    map.loadImage("/icons/town-hall-11.svg", (error, image) => {
        if (error) throw error;
        map.addImage("town-hall-11", image);
    });

    map.loadImage("/icons/lodging-11.svg", (error, image) => {
        if (error) throw error;
        map.addImage("lodging-11", image);
    });



    let iconSize = 2;
    // Layer for things to eat
    map.addLayer({
        "id": "places-to-eat",
        "type": "symbol",
        "source": "places",
        "filter": ["==", ["get", "Type"], "Things to eat"],
        "layout": {
            "icon-image": "restaurant-11",
            "icon-size": iconSize
        }
    });

    // Layer for things to see
    map.addLayer({
        "id": "places-to-see",
        "type": "symbol",
        "source": "places",
        "filter": ["==", ["get", "Type"], "Things to see"],
        "layout": {
            "icon-image": "town-hall-11",
            "icon-size": iconSize
        }
    });

    // Layer for hotels
    map.addLayer({
        "id": "hotels",
        "type": "symbol",
        "source": "places",
        "filter": ["==", ["get", "Type"], "Hotel"],
        "layout": {
            "icon-image": "lodging-11",
            "icon-size": iconSize
        }
    });

    const layers = ["places-to-eat", "places-to-see", "hotels"];

    // Create a popup but don’t add it to the map yet
    const popup = new mapboxgl.Popup({
        closeButton: true,
        closeOnClick: true
    });

    // Attach click event to ALL layers
    layers.forEach(layerId => {
        map.on('click', layerId, (e) => {
            const feature = e.features[0];

            // Build popup HTML generically for all properties
            // Initialize top div tag
            let description = '<div>';
            const keysToShow = ['Name', 'Google Maps'];

            // Build key values
            keysToShow.forEach(key => {
                let value = feature.properties[key];
                if (!value) return; // skip if no value

                if (typeof value === 'string' && value.startsWith('http')) {
                    value = `<a href="${value}" target="_blank" rel="noopener noreferrer">${value}</a>`;
                }

                description += `<strong>${key}:</strong> ${value}<br/>`;
            });

            // End pop up div wrapper
            description += '</div>';

            // Sanitize the new element
            const description_cleaned = DOMPurify.sanitize(description);

            popup
                .setLngLat(feature.geometry.coordinates)
                .setHTML(description_cleaned)
                .addTo(map);
        });

        map.on('mouseenter', layerId, () => {
            map.getCanvas().style.cursor = 'pointer';
        });
        map.on('mouseleave', layerId, () => {
            map.getCanvas().style.cursor = '';
        });
    });



});
