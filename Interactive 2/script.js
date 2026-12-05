/*
  Angular Leaflet Directive: https://github.com/tombatossals/angular-leaflet-directive
  Leaflet: https://github.com/Leaflet/Leaflet
*/

document.title = 'Interactive Map';

angular.module("app", ["leaflet-directive"])
.controller('GermanMapCtrl', ["$scope", "$http", function($scope, $http) {
  $scope.showCenterCoords = false;

  // Landegrænser (geojson) og landedata fra offentlige GitHub-repositories
  $scope.countriesGeoJson = "https://cdn.jsdelivr.net/gh/johan/world.geo.json@master/countries.geo.json";
  $scope.countriesJson = "https://cdn.jsdelivr.net/gh/lukes/ISO-3166-Countries-with-Regional-Codes@master/all/all.json";

  $scope.$on("leafletDirectiveMap.geojsonMouseover", function(event, feature, leafletEvent) {
    countryMouseover(feature, leafletEvent);
  });
  $scope.$on("leafletDirectiveMap.geojsonClick", function(event, featureSelected, leafletEvent) {
    countryClick(featureSelected, leafletEvent);
  });

  var continentProperties = {
    "150": {
      name: 'Europe',
      colors: [ '#F00', '#C33', '#900', '#F33', '#F66' ]
    },
    "019": {
      name: 'America',
      colors: [ '#069', '#366', '#036', '#39C', '#69C' ]
    },
    "002": {
      name: 'Africa',
      colors: [ '#0C0', '#393', '#090', '#3F3', '#6F6' ]
    },
    "142": {
      name: 'Asia',
      colors: [ '#FC0', '#C93', '#990', '#FC3', '#FC6' ]
    },
    "009": {
      name: 'Oceania',
      colors: [ '#C06', '#936', '#906', '#C39', '#C69' ]
    }
  };

  angular.extend($scope, {
    center: {
      lat: 57.0168,
      lng: 15.6445,
      zoom: 1
    },
    legend: {
      colors: [ '#F00', '#069', '#0C0', '#FC0', '#C06' ],
      labels: [ 'Europe', 'America', 'Africa', 'Asia', 'Oceania' ]
    },
    defaults: {
      // Kort uden stednavne (https, så det virker i Notion)
      tileLayer: "https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}.png"
    }
  });

  function selectCountry(country, event, color, fillColor) {
    var layer = event.target;
    layer.setStyle({
      weight: 2,
      color: color,
      fillColor: fillColor
    });
    layer.bringToFront();
  }

  // Klik på et land
  function countryClick(country, event) {
    selectCountry(country, event, '#444', '#fff');
    $scope.selectedCountry = country;
    $scope.selectedCountryData = $scope.countries[country.id] || {};
    console.log("click: ", country.properties.name);
    console.log($scope.selectedCountryData);
  }

  // Mus over et land
  function countryMouseover(country, event) {
    selectCountry(country, event, '#666', '#ddd');
  }

  // Find farve til landet ud fra kontinent
  function getColor(country) {
    if (!country || !country["region-code"] || !continentProperties[country["region-code"]]) {
      return "#FFF";
    }
    var colors = continentProperties[country["region-code"]].colors;
    var index = country["alpha-3"].charCodeAt(0) % colors.length;
    return colors[index];
  }

  function style(country) {
    return {
      fillColor: getColor($scope.countries[country.id]),
      weight: 1,
      opacity: 1,
      color: 'White',
      fillOpacity: 0.7
    };
  }

  // Hent landedata
  $http.get($scope.countriesJson).success(function(data, status) {
    $scope.countries = {};
    for (var i = 0; i < data.length; i++) {
      var country = data[i];
      country.flag = country['alpha-2'] ? country['alpha-2'].toLowerCase() : '';
      $scope.countries[country['alpha-3']] = country;
    }

    // Hent landegrænser (geojson)
    $http.get($scope.countriesGeoJson).success(function(geo, status) {
      angular.extend($scope, {
        geojson: {
          data: geo,
          style: style,
          resetStyleOnMouseout: true
        },
        selectedCountry: {},
        selectedCountryData: {}
      });
    }).error(function() {
      console.log("Kunne ikke hente landegrænser");
    });
  }).error(function() {
    console.log("Kunne ikke hente landedata");
  });
}]);
