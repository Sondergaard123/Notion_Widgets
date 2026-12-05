/*
  Angular Leaflet Directive: https://github.com/tombatossals/angular-leaflet-directive
  Leaflet: https://github.com/Leaflet/Leaflet
*/

document.title = 'Interactive Map';

angular.module("app", ["leaflet-directive"])
.controller('GermanMapCtrl', ["$scope", "$http", "leafletData", function($scope, $http, leafletData) {
  $scope.showCenterCoords = false;
  $scope.selectedCountry = {};
  $scope.selectedCountryData = {};

  // Landegrænser (geojson) og landedata fra offentlige GitHub-repositories
  var countriesGeoJson = "https://cdn.jsdelivr.net/gh/johan/world.geo.json@master/countries.geo.json";
  var countriesJson = "https://cdn.jsdelivr.net/gh/lukes/ISO-3166-Countries-with-Regional-Codes@master/all/all.json";

  var continentProperties = {
    "150": { name: 'Europe',  colors: [ '#F00', '#C33', '#900', '#F33', '#F66' ] },
    "019": { name: 'America', colors: [ '#069', '#366', '#036', '#39C', '#69C' ] },
    "002": { name: 'Africa',  colors: [ '#0C0', '#393', '#090', '#3F3', '#6F6' ] },
    "142": { name: 'Asia',    colors: [ '#FC0', '#C93', '#990', '#FC3', '#FC6' ] },
    "009": { name: 'Oceania', colors: [ '#C06', '#936', '#906', '#C39', '#C69' ] }
  };

  angular.extend($scope, {
    center: {
      lat: 42,
      lng: 10,
      zoom: 1
    },
    legend: {
      colors: [ '#F00', '#069', '#0C0', '#FC0', '#C06' ],
      labels: [ 'Europe', 'America', 'Africa', 'Asia', 'Oceania' ]
    },
    defaults: {
      // Fliserne bliver skjult/fjernet nedenfor, så kun landene tegnes
      tileLayer: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      minZoom: 0
    }
  });

  var geoLayer = null;
  var selectedLayer = null;

  // Find farve til landet ud fra kontinent
  function getColor(country) {
    if (!country || !country["region-code"] || !continentProperties[country["region-code"]]) {
      return "#555";
    }
    var colors = continentProperties[country["region-code"]].colors;
    var index = country["alpha-3"].charCodeAt(0) % colors.length;
    return colors[index];
  }

  function style(feature) {
    return {
      fillColor: getColor($scope.countries[feature.id]),
      weight: 1,
      opacity: 1,
      color: '#191919',
      fillOpacity: 0.75
    };
  }

  function hoverStyle(layer) {
    layer.setStyle({ weight: 2, color: '#fff', fillOpacity: 0.95 });
  }

  function selectedStyle(layer) {
    layer.setStyle({ weight: 3, color: '#fff', fillOpacity: 1 });
    layer.bringToFront();   // kun ved klik, ikke ved hover
  }

  // Tilpas kortets zoom, så hele verden fylder boksen
  function fitWorld(map) {
    map.invalidateSize();
    var size = map.getSize();
    var zx = Math.log(size.x / 256) / Math.LN2;
    var zy = Math.log(size.y / (0.64 * 256)) / Math.LN2;
    var z = Math.max(0, Math.min(zx, zy) - 0.05);
    map.setView([42, 10], z, { animate: false });
  }

  // Kobl hover og klik på hvert land
  function onEachFeature(feature, layer) {
    layer.on({
      mouseover: function() {
        if (layer !== selectedLayer) { hoverStyle(layer); }
      },
      mouseout: function() {
        if (layer !== selectedLayer) { geoLayer.resetStyle(layer); }
      },
      click: function() {
        if (selectedLayer && selectedLayer !== layer) {
          geoLayer.resetStyle(selectedLayer);
        }
        selectedLayer = layer;
        selectedStyle(layer);
        $scope.$evalAsync(function() {
          $scope.selectedCountry = feature;
          $scope.selectedCountryData = $scope.countries[feature.id] || {};
        });
        console.log("click: ", feature.properties.name);
      }
    });
  }

  // Fjern kortfliserne, så der kun er en ensfarvet baggrund
  function removeTiles(map) {
    map.eachLayer(function(l) {
      if (l instanceof L.TileLayer) { map.removeLayer(l); }
    });
  }

  // 1) Hent landedata
  $http.get(countriesJson).success(function(data) {
    $scope.countries = {};
    for (var i = 0; i < data.length; i++) {
      var country = data[i];
      country.flag = country['alpha-2'] ? country['alpha-2'].toLowerCase() : '';
      $scope.countries[country['alpha-3']] = country;
    }

    // 2) Hent landegrænser og tegn dem på kortet
    $http.get(countriesGeoJson).success(function(geo) {
      leafletData.getMap().then(function(map) {
        removeTiles(map);

        geoLayer = L.geoJson(geo, {
          style: style,
          onEachFeature: onEachFeature,
          filter: function(feature) { return feature.id !== 'ATA'; }  // skjul Antarktis
        }).addTo(map);

        map.setMaxBounds([[-90, -220], [90, 220]]);

        fitWorld(map);
        window.addEventListener('resize', function() { fitWorld(map); });
      });
    }).error(function() {
      console.log("Kunne ikke hente landegrænser");
    });
  }).error(function() {
    console.log("Kunne ikke hente landedata");
  });
}]);
