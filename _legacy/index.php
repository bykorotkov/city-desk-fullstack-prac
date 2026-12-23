<?php 
    $city = "Moscow";
    $geoUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" . urlencode($city) . "&count=1&language=ru&format=json";

    $ch = curl_init($geoUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $geoResponse = curl_exec($ch);

    $geoData = json_decode($geoResponse, true);

    if (empty($geoData['results'])) {
        header('Content-Type: application/json');
        http_response_code(404);
        echo json_encode(['error' => 'Город не найден']);
        exit;
    }

    $lat = $geoData['results'][0]['latitude'];
    $lon = $geoData['results'][0]['longitude'];

    $weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude={$lat}&longitude={$lon}&current_weather=true";

    $ch = curl_init($weatherUrl);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    $weatherResponse = curl_exec($ch);

    $weatherData = json_decode($weatherResponse, true);

    header('Content-Type: application/json');
    echo json_encode($weatherData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>