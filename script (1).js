// Primary Reference Coordinates (Javier Municipal Compound, Poblacion Zone 1)
const JAVIER_CENTER = [10.7780, 124.9450];
const NEW_HALL_LAT = 10.79443;
const NEW_HALL_LNG = 124.93571;
const OLD_HALL_LAT = 10.79422;
const OLD_HALL_LNG = 124.93597;

const map = L.map("map").setView(JAVIER_CENTER, 12);

const topoLayer = L.tileLayer(
  "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
  { maxZoom: 17, attribution: "&copy; OpenTopoMap (CC-BY-SA)" }
).addTo(map);

const osmLayer = L.tileLayer(
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  { maxZoom: 19, attribution: "&copy; OpenStreetMap contributors" }
);

const satLayer = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 19, attribution: "Tiles &copy; Esri" }
);

L.control.layers(
  { "Topographic Terrain": topoLayer, "Street Map": osmLayer, "Satellite Imagery": satLayer },
  null,
  { position: "topright" }
).addTo(map);

function createMinimalIcon(strokeHex, fillRgba, shapeClass, size, showCoreDot, doubleRing) {
  const el = document.createElement("div");
  el.className = "min-pin " + shapeClass;
  el.style.width = size + "px";
  el.style.height = size + "px";
  el.style.border = "2.5px solid " + strokeHex;
  el.style.backgroundColor = fillRgba;

  if (doubleRing) {
    el.style.boxShadow = "0 0 0 2.5px rgba(255,255,255,0.9), 0 0 0 4.5px " + strokeHex;
  } else {
    el.style.boxShadow = "0 2px 6px rgba(15, 23, 42, 0.25)";
  }

  if (showCoreDot) {
    const core = document.createElement("span");
    core.className = "pin-dot-core";
    core.style.backgroundColor = strokeHex;
    el.appendChild(core);
  }

  return L.divIcon({
    className: "",
    html: el,
    iconSize: L.point(size, size),
    iconAnchor: L.point(size / 2, size / 2),
    popupAnchor: L.point(0, -size / 2)
  });
}

function buildPopup(badgeBg, badgeLabel, title, brgy, lat, lng, dms, nearestText, details) {
  const box = document.createElement("div");
  box.className = "popup-box";

  const badge = document.createElement("span");
  badge.className = "popup-badge";
  badge.style.backgroundColor = badgeBg;
  badge.textContent = badgeLabel;
  box.appendChild(badge);

  const h3 = document.createElement("h3");
  h3.textContent = title;
  box.appendChild(h3);

  const p1 = document.createElement("p");
  p1.textContent = "Barangay: " + (brgy || "N/A") + ", Javier, Leyte";
  box.appendChild(p1);

  const p2 = document.createElement("p");
  p2.textContent =
    "Coordinates: " +
    Number(lat).toFixed(5) +
    "\u00B0 N, " +
    Number(lng).toFixed(5) +
    "\u00B0 E" +
    (dms ? " (" + dms + ")" : "");
  box.appendChild(p2);

  if (nearestText) {
    const pNear = document.createElement("div");
    pNear.className = "popup-nearest";
    pNear.textContent = "Nearest Evacuation: " + nearestText;
    box.appendChild(pNear);
  }

  const p3 = document.createElement("p");
  p3.textContent = "Details: " + (details || "No remarks available.");
  box.appendChild(p3);

  return box;
}

// Primary Reference Markers (Municipal Compound)
const newHallMarker = L.marker([NEW_HALL_LAT, NEW_HALL_LNG], {
  icon: createMinimalIcon("#7c3aed", "rgba(124, 58, 237, 0.24)", "pin-hub", 24, true, true)
}).addTo(map);

newHallMarker.bindPopup(
  buildPopup(
    "#7c3aed",
    "Municipal Compound (New Bldg.)",
    "Javier Municipal Hall / MDRRMO Command Post",
    "Poblacion Zone 1",
    NEW_HALL_LAT,
    NEW_HALL_LNG,
    "10\u00B0 47\u2032 40\u2033 N, 124\u00B0 56\u2032 09\u2033 E",
    "",
    "New Municipal Building housing the MDRRMO Operations Center and primary emergency dispatch hub."
  )
);

const oldHallMarker = L.marker([OLD_HALL_LAT, OLD_HALL_LNG], {
  icon: createMinimalIcon("#7c3aed", "rgba(124, 58, 237, 0.20)", "pin-hub", 22, true, false)
}).addTo(map);

oldHallMarker.bindPopup(
  buildPopup(
    "#7c3aed",
    "Municipal Compound (Old Bldg.)",
    "Javier Old Municipal Building",
    "Poblacion Zone 1",
    OLD_HALL_LAT,
    OLD_HALL_LNG,
    "10\u00B0 47\u2032 39\u2033 N, 124\u00B0 56\u2032 10\u2033 E",
    "",
    "Adjacent civic building inside the Javier Municipal Compound supporting administrative and relief logistics."
  )
);

function getRiskPalette(risk) {
  switch (risk) {
    case "High":
      return { hex: "#dc2626", rgba: "rgba(220, 38, 38, 0.24)" };
    case "Moderate":
      return { hex: "#d97706", rgba: "rgba(217, 119, 6, 0.24)" };
    case "Low":
      return { hex: "#0284c7", rgba: "rgba(2, 132, 199, 0.24)" };
    default:
      return { hex: "#059669", rgba: "rgba(5, 150, 105, 0.24)" };
  }
}

function getMarkerVisual(props) {
  const pal = getRiskPalette(props.risk_level);
  if (props.feature_type === "Flood") {
    return createMinimalIcon(pal.hex, pal.rgba, "pin-flood", 22, true, false);
  }
  if (props.feature_type === "Landslide") {
    return createMinimalIcon(pal.hex, pal.rgba, "pin-landslide", 18, true, false);
  }
  if (props.preferred) {
    return createMinimalIcon("#059669", "rgba(5, 150, 105, 0.28)", "pin-hub", 24, true, true);
  }
  return createMinimalIcon("#059669", "rgba(5, 150, 105, 0.22)", "pin-evac", 20, true, false);
}

let allGeoJsonFeatures = [];
const markersLayer = L.layerGroup().addTo(map);

function updateMap() {
  markersLayer.clearLayers();
  const listEl = document.getElementById("feature-list");
  listEl.innerHTML = "";

  const checkedCats = Array.from(document.querySelectorAll(".layer-filter:checked")).map(function (c) {
    return c.value;
  });
  const riskVal = document.getElementById("risk-filter").value;

  const filteredFeatures = allGeoJsonFeatures.filter(function (feat) {
    const props = feat.properties || {};
    const catOk = checkedCats.indexOf(props.feature_type) !== -1;
    const riskOk = riskVal === "ALL" || props.risk_level === riskVal;
    return catOk && riskOk;
  });

  document.getElementById("feature-count").textContent = filteredFeatures.length;

  L.geoJSON(
    { type: "FeatureCollection", features: filteredFeatures },
    {
      pointToLayer: function (feature, latlng) {
        return L.marker(latlng, { icon: getMarkerVisual(feature.properties || {}) });
      },
      onEachFeature: function (feature, layer) {
        const props = feature.properties || {};
        const coords = (feature.geometry && feature.geometry.coordinates) || [0, 0];
        const lat = typeof props.latitude === "number" ? props.latitude : coords[1];
        const lng = typeof props.longitude === "number" ? props.longitude : coords[0];
        const pal = getRiskPalette(props.risk_level);

        const name = props.name ?? "Unnamed Location";
        const fType = props.feature_type ?? "Unknown";
        const rLevel = props.risk_level ?? "Unknown";
        const brgy = props.barangay ?? "N/A";
        const notes = props.capacity_or_notes ?? "No remarks available.";
        const nearest = props.nearest_evacuation ?? "";

        layer.bindPopup(
          buildPopup(pal.hex, fType + " \u2022 " + rLevel, name, brgy, lat, lng, "", nearest, notes)
        );

        const li = document.createElement("li");
        li.style.borderLeftColor = pal.hex;

        const titleEl = document.createElement("strong");
        titleEl.textContent = name;
        li.appendChild(titleEl);

        const subEl = document.createElement("small");
        subEl.textContent = fType + " (" + rLevel + ") \u2022 Brgy. " + brgy;
        li.appendChild(subEl);

        li.addEventListener("click", function () {
          map.flyTo([lat, lng], 15, { duration: 0.8 });
          layer.openPopup();
        });

        listEl.appendChild(li);
      }
    }
  ).addTo(markersLayer);
}

fetch("./data/javier_hazards.geojson")
  .then(function (response) {
    if (!response.ok) {
      throw new Error("HTTP error " + response.status + " loading GeoJSON");
    }
    return response.json();
  })
  .then(function (data) {
    allGeoJsonFeatures = data.features || [];
    updateMap();
  })
  .catch(function (err) {
    console.error("Failed to fetch GeoJSON:", err);
  });

document.querySelectorAll(".layer-filter").forEach(function (cb) {
  cb.addEventListener("change", updateMap);
});

document.getElementById("risk-filter").addEventListener("change", updateMap);

document.getElementById("btn-reset-view").addEventListener("click", function () {
  map.flyTo(JAVIER_CENTER, 12, { duration: 0.8 });
});
