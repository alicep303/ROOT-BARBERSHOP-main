<?php


header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=utf-8");

// Caminho absoluto para o JSON 
$file = __DIR__ . "/agendamentos.json";

// Lê o body JSON
$raw = file_get_contents("php://input");
$data = json_decode($raw, true);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Método não permitido"]);
    exit;
}

if (!$data || !isset($data["date"]) || !isset($data["hour"]) || !isset($data["client"])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Dados inválidos ou incompletos"]);
    exit;
}

// normaliza dados simples
$date = trim($data["date"]);
$hour = trim($data["hour"]);
$client = trim($data["client"]);

if ($date === "" || $hour === "" || $client === "") {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Campos não podem ser vazios"]);
    exit;
}

// lê arquivo existente (ou cria array vazio)
$agendamentos = [];
if (file_exists($file)) {
    $content = @file_get_contents($file);
    if ($content !== false && $content !== '') {
        $decoded = json_decode($content, true);
        if (is_array($decoded)) $agendamentos = $decoded;
    }
}

// verifica conflito
foreach ($agendamentos as $ag) {
    if (isset($ag['date']) && isset($ag['hour']) && $ag['date'] === $date && $ag['hour'] === $hour) {
        http_response_code(409); // conflito
        echo json_encode(["success" => false, "message" => "Horário já ocupado"]);
        exit;
    }
}

// adiciona novo
$agendamentos[] = ["date" => $date, "hour" => $hour, "client" => $client];

// tenta salvar
$written = @file_put_contents($file, json_encode($agendamentos, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

if ($written === false) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Falha ao salvar no servidor. Verifique permissões."]);
    exit;
}

http_response_code(201);
echo json_encode(["success" => true, "message" => "Agendamento salvo com sucesso", "data" => ["date"=>$date,"hour"=>$hour,"client"=>$client]]);
?>
