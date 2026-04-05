const airports = {
  DEL: { name: "Delhi", code: "DEL", lat: 28.5562, lng: 77.1 },
  BOM: { name: "Mumbai", code: "BOM", lat: 19.0896, lng: 72.8656 },
  BLR: { name: "Bengaluru", code: "BLR", lat: 13.1986, lng: 77.7066 },
  HYD: { name: "Hyderabad", code: "HYD", lat: 17.2403, lng: 78.4294 },
  MAA: { name: "Chennai", code: "MAA", lat: 12.9941, lng: 80.1709 },
  CCU: { name: "Kolkata", code: "CCU", lat: 22.6547, lng: 88.4467 },
  GOI: { name: "Goa", code: "GOI", lat: 15.3808, lng: 73.8314 },
  AMD: { name: "Ahmedabad", code: "AMD", lat: 23.0745, lng: 72.6347 },
  COK: { name: "Kochi", code: "COK", lat: 10.152, lng: 76.4019 },
  PNQ: { name: "Pune", code: "PNQ", lat: 18.5821, lng: 73.9197 }
};

const routes = {
  DEL: { AMD: 775, BOM: 1148, CCU: 1305, HYD: 1253 },
  AMD: { DEL: 775, BOM: 442, PNQ: 520, GOI: 858 },
  BOM: { DEL: 1148, AMD: 442, PNQ: 120, GOI: 435, BLR: 842, HYD: 622 },
  PNQ: { AMD: 520, BOM: 120, BLR: 734, HYD: 504 },
  GOI: { AMD: 858, BOM: 435, BLR: 560, COK: 683 },
  BLR: { BOM: 842, PNQ: 734, GOI: 560, HYD: 500, MAA: 290, COK: 364 },
  HYD: { DEL: 1253, BOM: 622, PNQ: 504, BLR: 500, MAA: 626, CCU: 1180 },
  MAA: { BLR: 290, HYD: 626, COK: 531, CCU: 1366 },
  COK: { GOI: 683, BLR: 364, MAA: 531 },
  CCU: { DEL: 1305, HYD: 1180, MAA: 1366 }
};

const averageFlightSpeedKmh = 780;
const sourceSelect = document.getElementById("source");
const destinationSelect = document.getElementById("destination");
const airportList = document.getElementById("airportList");
const routeForm = document.getElementById("routeForm");
const resultCard = document.getElementById("resultCard");
const alternativesCard = document.getElementById("alternativesCard");
const statusMessage = document.getElementById("statusMessage");
const shortestPath = document.getElementById("shortestPath");
const shortestDistance = document.getElementById("shortestDistance");
const shortestTime = document.getElementById("shortestTime");
const longestPath = document.getElementById("longestPath");
const longestDistance = document.getElementById("longestDistance");
const longestTime = document.getElementById("longestTime");
const alternativesList = document.getElementById("alternativesList");
const locateBtn = document.getElementById("locateBtn");
const showShortestBtn = document.getElementById("showShortestBtn");
const showLongestBtn = document.getElementById("showLongestBtn");

const map = L.map("map").setView([21.2, 78.9], 5);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const airportMarkers = [];
let routeLayer = null;
let currentShortestRoute = null;
let currentLongestRoute = null;

function populateAirports() {
  const airportCodes = Object.keys(airports);
  const defaultOption = '<option value="">Select an airport</option>';

  sourceSelect.innerHTML = defaultOption;
  destinationSelect.innerHTML = defaultOption;
  airportList.innerHTML = "";

  airportCodes.forEach((code) => {
    const airport = airports[code];
    const optionMarkup = `<option value="${code}">${airport.name} (${airport.code})</option>`;
    sourceSelect.insertAdjacentHTML("beforeend", optionMarkup);
    destinationSelect.insertAdjacentHTML("beforeend", optionMarkup);
    airportList.insertAdjacentHTML(
      "beforeend",
      `<div class="airport-pill"><strong>${airport.name}</strong><span>${airport.code}</span></div>`
    );

    const marker = L.marker([airport.lat, airport.lng])
      .addTo(map)
      .bindPopup(`${airport.name} (${airport.code})`);
    airportMarkers.push(marker);
  });
}

function dijkstra(graph, start, end, blockedEdges = []) {
  const blockedSet = new Set(
    blockedEdges.map(([from, to]) => `${from}-${to}`)
  );
  const distances = {};
  const previous = {};
  const unvisited = new Set(Object.keys(graph));

  Object.keys(graph).forEach((node) => {
    distances[node] = Infinity;
    previous[node] = null;
  });

  distances[start] = 0;

  while (unvisited.size > 0) {
    let currentNode = null;

    unvisited.forEach((node) => {
      if (currentNode === null || distances[node] < distances[currentNode]) {
        currentNode = node;
      }
    });

    if (currentNode === null || distances[currentNode] === Infinity) {
      break;
    }

    unvisited.delete(currentNode);

    if (currentNode === end) {
      break;
    }

    Object.entries(graph[currentNode]).forEach(([neighbor, distance]) => {
      if (!unvisited.has(neighbor)) {
        return;
      }

      if (
        blockedSet.has(`${currentNode}-${neighbor}`) ||
        blockedSet.has(`${neighbor}-${currentNode}`)
      ) {
        return;
      }

      const candidateDistance = distances[currentNode] + distance;
      if (candidateDistance < distances[neighbor]) {
        distances[neighbor] = candidateDistance;
        previous[neighbor] = currentNode;
      }
    });
  }

  const path = [];
  let current = end;

  while (current) {
    path.unshift(current);
    current = previous[current];
  }

  if (path[0] !== start) {
    return { distance: Infinity, path: [] };
  }

  return { distance: distances[end], path };
}

function findLongestPath(graph, start, end) {
  let bestRoute = { distance: -Infinity, path: [] };
  const visited = new Set([start]);

  function dfs(current, path, distance) {
    if (current === end) {
      if (distance > bestRoute.distance) {
        bestRoute = { distance, path: [...path] };
      }
      return;
    }

    Object.entries(graph[current]).forEach(([neighbor, edgeDistance]) => {
      if (visited.has(neighbor)) {
        return;
      }

      visited.add(neighbor);
      path.push(neighbor);
      dfs(neighbor, path, distance + edgeDistance);
      path.pop();
      visited.delete(neighbor);
    });
  }

  dfs(start, [start], 0);

  if (bestRoute.distance === -Infinity) {
    return { distance: Infinity, path: [] };
  }

  return bestRoute;
}

function formatDuration(distanceKm) {
  const hoursDecimal = distanceKm / averageFlightSpeedKmh + 0.5;
  const hours = Math.floor(hoursDecimal);
  const minutes = Math.round((hoursDecimal - hours) * 60);
  return `${hours}h ${minutes}m`;
}

function pathToLabel(path) {
  return path
    .map((code) => `${airports[code].name} (${code})`)
    .join(" -> ");
}

function drawRoute(path, color = "#ffb703") {
  if (routeLayer) {
    map.removeLayer(routeLayer);
  }

  const latLngs = path.map((code) => [airports[code].lat, airports[code].lng]);
  routeLayer = L.polyline(latLngs, {
    color,
    weight: 5,
    opacity: 0.9
  }).addTo(map);

  map.fitBounds(routeLayer.getBounds(), { padding: [40, 40] });
}

function showResult(shortestRouteResult, longestRouteResult, alternativeRoutes) {
  resultCard.classList.remove("d-none");
  alternativesCard.classList.remove("d-none");
  shortestPath.textContent = pathToLabel(shortestRouteResult.path);
  shortestDistance.textContent = `${shortestRouteResult.distance} km`;
  shortestTime.textContent = formatDuration(shortestRouteResult.distance);
  longestPath.textContent = pathToLabel(longestRouteResult.path);
  longestDistance.textContent = `${longestRouteResult.distance} km`;
  longestTime.textContent = formatDuration(longestRouteResult.distance);

  alternativesList.innerHTML = "";

  if (alternativeRoutes.length === 0) {
    alternativesList.innerHTML = "<p class='mb-0 text-muted'>No alternative routes found.</p>";
    return;
  }

  alternativeRoutes.forEach((route, index) => {
    alternativesList.insertAdjacentHTML(
      "beforeend",
      `<div class="alt-item">
        <h4>Option ${index + 1}</h4>
        <div>${pathToLabel(route.path)}</div>
        <div class="text-muted">${route.distance} km • ${formatDuration(route.distance)}</div>
      </div>`
    );
  });
}

function getAlternativeRoutes(start, end, shortestPath) {
  const candidates = [];

  for (let i = 0; i < shortestPath.length - 1; i += 1) {
    const edge = [shortestPath[i], shortestPath[i + 1]];
    const candidate = dijkstra(routes, start, end, [edge]);

    if (
      candidate.path.length > 0 &&
      !candidates.some((item) => item.path.join("-") === candidate.path.join("-"))
    ) {
      candidates.push(candidate);
    }
  }

  return candidates
    .filter((route) => route.distance !== Infinity)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 3);
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.style.color = isError ? "#ffb4a2" : "";
}

function findNearestAirport(latitude, longitude) {
  let nearest = null;
  let bestDistance = Infinity;

  Object.values(airports).forEach((airport) => {
    const latDiff = latitude - airport.lat;
    const lngDiff = longitude - airport.lng;
    const score = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);

    if (score < bestDistance) {
      bestDistance = score;
      nearest = airport;
    }
  });

  return nearest;
}

routeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const source = sourceSelect.value;
  const destination = destinationSelect.value;

  if (!source || !destination) {
    showStatus("Please select both source and destination airports.", true);
    return;
  }

  if (source === destination) {
    showStatus("Source and destination cannot be the same airport.", true);
    return;
  }

  const shortestRoute = dijkstra(routes, source, destination);
  const longestRoute = findLongestPath(routes, source, destination);

  if (shortestRoute.distance === Infinity || shortestRoute.path.length === 0) {
    showStatus("No route found for the selected airports.", true);
    resultCard.classList.add("d-none");
    alternativesCard.classList.add("d-none");
    return;
  }

  currentShortestRoute = shortestRoute;
  currentLongestRoute = longestRoute;
  const alternativeRoutes = getAlternativeRoutes(source, destination, shortestRoute.path);
  showResult(shortestRoute, longestRoute, alternativeRoutes);
  drawRoute(shortestRoute.path);
  showStatus("Shortest and longest routes calculated successfully.");
});

showShortestBtn.addEventListener("click", () => {
  if (!currentShortestRoute) {
    return;
  }

  drawRoute(currentShortestRoute.path);
  showStatus("Showing shortest route on the map.");
});

showLongestBtn.addEventListener("click", () => {
  if (!currentLongestRoute) {
    return;
  }

  drawRoute(currentLongestRoute.path, "#8ecae6");
  showStatus("Showing longest route on the map.");
});

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showStatus("Geolocation is not supported in this browser.", true);
    return;
  }

  showStatus("Detecting your nearest airport...");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const nearestAirport = findNearestAirport(
        position.coords.latitude,
        position.coords.longitude
      );

      if (nearestAirport) {
        sourceSelect.value = nearestAirport.code;
        map.setView([nearestAirport.lat, nearestAirport.lng], 6);
        showStatus(`Nearest airport detected: ${nearestAirport.name} (${nearestAirport.code}).`);
      }
    },
    () => {
      showStatus("Unable to detect your location. Please allow location access.", true);
    }
  );
});

populateAirports();
