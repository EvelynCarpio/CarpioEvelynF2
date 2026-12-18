<?php

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$host     = "localhost";
$bd       = "sistema_eventos";
$usuario  = "root";
$password = "";

try {
    $pdo = new PDO(
        "mysql:host=$host;port=3307;dbname=$bd;charset=utf8mb4",
        $usuario,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
} catch (PDOException $e){
    http_response_code(500);
    exit(json_encode(['error'=> 'Error de conexión']));
}

$accion = $_GET['accion'] ?? '';
$metodo = $_SERVER['REQUEST_METHOD'];
$d      = json_decode(file_get_contents('php://input'), true) ?? [];
$id     = (int)($_GET['id'] ?? 0);


function ejecutar($pdo, $sql, $params) {
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    return $pdo->lastInsertId();
}


if ($accion === 'eventos') {
    if ($metodo === 'GET') {
        echo json_encode($pdo->query('SELECT * FROM Eventos ORDER BY fecha ASC')->fetchAll());
    } elseif ($metodo === 'POST') {
        $nuevoId = ejecutar($pdo, 'INSERT INTO Eventos (nombre, descripcion, fecha, ubicacion) VALUES (?, ?, ?, ?)',
            [trim($d['nombre'] ?? ''), 
            trim($d['descripcion'] ?? ''), 
            $d['fecha'] ?? '', 
            trim($d['ubicacion'] ?? '')]);
        echo json_encode(['ok' => true, 'id' => (int)$nuevoId]);
    } elseif ($metodo === 'PUT') {
        ejecutar($pdo, 'UPDATE Eventos SET nombre=?, descripcion=?, fecha=?, ubicacion=? WHERE evento_id=?',
            [trim($d['nombre'] ?? ''), 
            trim($d['descripcion'] ?? ''), $d['fecha'] ?? '', 
            trim($d['ubicacion'] ?? ''), 
            (int)($d['evento_id'] ?? 0)]);
        echo json_encode(['ok' => true]);
    } elseif ($metodo === 'DELETE') {
        ejecutar($pdo, 'DELETE FROM Eventos WHERE evento_id=?', [$id]);
        echo json_encode(['ok' => true]);
    }
}

// --- CLIENTES ---
elseif ($accion === 'clientes') {
    if ($metodo === 'GET') {
        echo json_encode($pdo->query('SELECT * FROM Clientes ORDER BY cliente_id DESC')->fetchAll());
    } elseif ($metodo === 'POST') {
        $nuevoId = ejecutar($pdo, 'INSERT INTO Clientes (nombre, apellido, email, telefono) VALUES (?, ?, ?, ?)',
            [trim($d['nombre'] ?? ''), 
            trim($d['apellido'] ?? ''), 
            trim($d['email'] ?? ''), 
            trim($d['telefono'] ?? '')]);
        echo json_encode(['ok' => true, 'id' => (int)$nuevoId]);
    } elseif ($metodo === 'PUT') {
        ejecutar($pdo, 'UPDATE Clientes SET nombre=?, apellido=?, email=?, telefono=? WHERE cliente_id=?',
            [trim($d['nombre'] ?? ''), 
            trim($d['apellido'] ?? ''), 
            trim($d['email'] ?? ''), 
            trim($d['telefono'] ?? ''), 
            (int)($d['cliente_id'] ?? 0)]);
        echo json_encode(['ok' => true]);
    } elseif ($metodo === 'DELETE') {
        ejecutar($pdo, 'DELETE FROM Clientes WHERE cliente_id=?', [$id]);
        echo json_encode(['ok' => true]);
    }
}


elseif ($accion === 'reservaciones') {
    if ($metodo === 'GET') {
        $sql = 'SELECT r.reservacion_id, r.fecha_reservacion, e.evento_id, e.nombre AS evento, e.fecha AS fecha_evento,
                       e.ubicacion, c.cliente_id, CONCAT(c.nombre, " ", c.apellido) AS cliente, c.email, c.telefono
                FROM Reservaciones r
                INNER JOIN Eventos e ON e.evento_id = r.evento_id
                INNER JOIN Clientes c ON c.cliente_id = r.cliente_id
                ORDER BY r.reservacion_id DESC';
        echo json_encode($pdo->query($sql)->fetchAll());
    } elseif ($metodo === 'POST') {
        $nuevoId = ejecutar($pdo, 'INSERT INTO Reservaciones (evento_id, cliente_id) VALUES (?, ?)',
            [(int)($d['evento_id'] ?? 0), (int)($d['cliente_id'] ?? 0)]);
        echo json_encode(['ok' => true, 'id' => (int)$nuevoId]);
    } elseif ($metodo === 'PUT') {
        ejecutar($pdo, 'UPDATE Reservaciones SET evento_id=?, cliente_id=? WHERE reservacion_id=?',
            [(int)($d['evento_id'] ?? 0), 
            (int)($d['cliente_id'] ?? 0), 
            (int)($d['reservacion_id'] ?? 0)]);
        echo json_encode(['ok' => true]);
    } elseif ($metodo === 'DELETE') {
        ejecutar($pdo, 'DELETE FROM Reservaciones WHERE reservacion_id=?', [$id]);
        echo json_encode(['ok' => true]);
    }
}

else {
    http_response_code(400);
    echo json_encode(['error' => 'No valido']);
}