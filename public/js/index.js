// Import base map
mapboxgl.accessToken = MAPBOX_TOKEN;
const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/tjx0/cmd65kkc400ek01s8huyy291a",
    center: [-65.12, 21.64],
    zoom: 2.2
});

function loadImage(url) {
    return new Promise((resolve, reject) => {
        map.loadImage(url, (error, image) => {
            if (error) reject(error);
            else resolve(image);
        });
    });
}

map.on("load", () => {

    // map.on("zoom", () => { console.log(map.getZoom()); });

    map.addSource("places", {
        "type": "geojson",
        "data": `/data/output.geojson?ts=${Date.now()}`
    });



    Promise.all([
        loadImage("/icons/map-pin.png")
    ])
        .then(([mappin]) => {
            map.addImage("map-pin", mappin);



            // Icon zoom sizing
            const iconSize = [
                "interpolate", ["linear"], ["zoom"],
                4, 0.07,
                8, 0.15,
                12, 0.25
            ]


            // Layer for things to eat
            map.addLayer({
                "id": "places-to-eat",
                "type": "symbol",
                "source": "places",
                "filter": ["==", ["get", "Type"], "Things to eat"],
                "layout": {
                    "icon-image": "map-pin",
                    "icon-size": iconSize,
                    "icon-allow-overlap": true
                }
            });

            // Layer for things to see
            map.addLayer({
                "id": "places-to-see",
                "type": "symbol",
                "source": "places",
                "filter": ["==", ["get", "Type"], "Things to see"],
                "layout": {
                    "icon-image": "map-pin",
                    "icon-size": iconSize,
                    "icon-allow-overlap": true
                }
            });

            // Layer for hotels
            map.addLayer({
                "id": "hotels",
                "type": "symbol",
                "source": "places",
                "filter": ["==", ["get", "Type"], "Hotel"],
                "layout": {
                    "icon-image": "map-pin",
                    "icon-size": iconSize,
                    "icon-allow-overlap": true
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
                    const keysToShow = ['Name', 'Maps'];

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
                    const description_cleaned = DOMPurify.sanitize(description, {
                        ADD_ATTR: ['target', 'rel']
                    });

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
        })
        .catch(err => console.error("Failed to load map images: ", err));






});
