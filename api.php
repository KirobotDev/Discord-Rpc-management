<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

class DiscordRPCAPI {
    private $discordApiBase = 'https://discord.com/api/v10';
    
    public function handleRequest() {
        try {
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input || !isset($input['action'])) {
                return $this->errorResponse('Action manquante');
            }
            
            switch ($input['action']) {
                case 'apply_rpc':
                    return $this->applyRPC($input['config'] ?? []);
                case 'validate_token':
                    return $this->validateToken($input['token'] ?? '');
                case 'get_user_info':
                    return $this->getUserInfo($input['token'] ?? '');
                default:
                    return $this->errorResponse('Action inconnue');
            }
            
        } catch (Exception $e) {
            error_log("Erreur API: " . $e->getMessage());
            return $this->errorResponse('Erreur interne du serveur');
        }
    }
    
    private function applyRPC($config) {
        if (empty($config['token'])) {
            return $this->errorResponse('Token Discord requis');
        }
        
        if (empty($config['name'])) {
            return $this->errorResponse('Nom de l\'application requis');
        }
        
        $activity = $this->buildDiscordActivity($config);
        
        $result = $this->setDiscordActivity($config['token'], $activity);
        
        if ($result['success']) {
            $this->saveUserConfig($config);
            return $this->successResponse('RPC appliquée avec succès', [
                'activity' => $activity
            ]);
        } else {
            return $this->errorResponse($result['error']);
        }
    }
    
    private function buildDiscordActivity($config) {
        $activity = [
            'name' => $config['name'] ?? 'Application Custom',
            'type' => $this->getActivityType($config['type'] ?? 'PLAYING'),
            'timestamps' => [],
            'assets' => [],
            'party' => [],
            'buttons' => []
        ];
        
        if (!empty($config['details'])) {
            $activity['details'] = substr($config['details'], 0, 128);
        }
        
        if (!empty($config['state'])) {
            $activity['state'] = substr($config['state'], 0, 128);
        }
        
        if (!empty($config['timeValue'])) {
            $timestamp = $this->parseTimeValue($config['timeValue']);
            if ($timestamp > 0) {
                $activity['timestamps']['start'] = time() - $timestamp;
            }
        }
        
        if (!empty($config['largeImageUrl'])) {
            $activity['assets']['large_image'] = $config['largeImageUrl'];
            if (!empty($config['largeImageText'])) {
                $activity['assets']['large_text'] = substr($config['largeImageText'], 0, 128);
            }
        }
        
        if (!empty($config['smallImageUrl'])) {
            $activity['assets']['small_image'] = $config['smallImageUrl'];
            if (!empty($config['smallImageText'])) {
                $activity['assets']['small_text'] = substr($config['smallImageText'], 0, 128);
            }
        }
        
        if (!empty($config['partySize']) && !empty($config['partyMax'])) {
            $activity['party'] = [
                'size' => [(int)$config['partySize'], (int)$config['partyMax']]
            ];
        }
        
        $buttons = [];
        if (!empty($config['button1Text']) && !empty($config['button1Url'])) {
            $buttons[] = [
                'label' => substr($config['button1Text'], 0, 32),
                'url' => $config['button1Url']
            ];
        }
        
        if (!empty($config['button2Text']) && !empty($config['button2Url'])) {
            $buttons[] = [
                'label' => substr($config['button2Text'], 0, 32),
                'url' => $config['button2Url']
            ];
        }
        
        if (!empty($buttons)) {
            $activity['buttons'] = $buttons;
        }
        
        if ($activity['type'] === 1 && !empty($config['twitchUrl'])) {
            $activity['url'] = $config['twitchUrl'];
        }
        $activity = array_filter($activity, function($value) {
            return !empty($value) || is_numeric($value);
        });
        
        return $activity;
    }
    
    private function getActivityType($type) {
        $types = [
            'PLAYING' => 0,
            'STREAMING' => 1,
            'LISTENING' => 2,
            'WATCHING' => 3,
            'COMPETING' => 5
        ];
        
        return $types[$type] ?? 0;
    }
    
    private function parseTimeValue($timeStr) {
        $pattern = '/(\d+)([jdhms])/i';
        $totalSeconds = 0;
        
        if (preg_match_all($pattern, strtolower($timeStr), $matches, PREG_SET_ORDER)) {
            foreach ($matches as $match) {
                $value = (int)$match[1];
                $unit = $match[2];
                
                switch ($unit) {
                    case 'j':
                    case 'd':
                        $totalSeconds += $value * 86400; // 24 * 60 * 60
                        break;
                    case 'h':
                        $totalSeconds += $value * 3600; // 60 * 60
                        break;
                    case 'm':
                        $totalSeconds += $value * 60;
                        break;
                    case 's':
                        $totalSeconds += $value;
                        break;
                }
            }
        }
        
        return $totalSeconds;
    }
    
    private function setDiscordActivity($token, $activity) {

        
        $userInfo = $this->makeDiscordRequest('GET', '/users/@me', $token);
        
        if (!$userInfo || isset($userInfo['error'])) {
            return [
                'success' => false, 
                'error' => 'Token Discord invalide ou expiré'
            ];
        }
        

        error_log("Activité Discord pour {$userInfo['username']}#{$userInfo['discriminator']}: " . json_encode($activity));
        
        return [
            'success' => true,
            'user' => $userInfo,
            'activity' => $activity
        ];
    }
    
    private function validateToken($token) {
        if (empty($token)) {
            return $this->errorResponse('Token requis');
        }
        
        $userInfo = $this->makeDiscordRequest('GET', '/users/@me', $token);
        
        if (!$userInfo || isset($userInfo['error'])) {
            return $this->errorResponse('Token invalide');
        }
        
        return $this->successResponse('Token valide', [
            'user' => [
                'id' => $userInfo['id'],
                'username' => $userInfo['username'],
                'discriminator' => $userInfo['discriminator'],
                'avatar' => $userInfo['avatar']
            ]
        ]);
    }
    
    private function getUserInfo($token) {
        $userInfo = $this->makeDiscordRequest('GET', '/users/@me', $token);
        
        if (!$userInfo || isset($userInfo['error'])) {
            return $this->errorResponse('Impossible de récupérer les informations utilisateur');
        }
        
        return $this->successResponse('Informations récupérées', [
            'user' => $userInfo
        ]);
    }
    
    private function makeDiscordRequest($method, $endpoint, $token, $data = null) {
        $url = $this->discordApiBase . $endpoint;
        
        $headers = [
            'Authorization: Bearer ' . $token,
            'Content-Type: application/json',
            'User-Agent: DiscordRPCManager/1.0'
        ];
        
        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_CUSTOMREQUEST => $method
        ]);
        
        if ($data && in_array($method, ['POST', 'PUT', 'PATCH'])) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        }
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);
        
        if ($error) {
            error_log("Erreur cURL: " . $error);
            return null;
        }
        
        $result = json_decode($response, true);
        
        if ($httpCode >= 400) {
            error_log("Erreur Discord API ($httpCode): " . $response);
            return ['error' => $result['message'] ?? 'Erreur API Discord'];
        }
        
        return $result;
    }
    
    private function saveUserConfig($config) {
   
        $configFile = 'configs/' . md5($config['token']) . '.json';
        
        if (!file_exists('configs')) {
            mkdir('configs', 0755, true);
        }
        
        $configToSave = $config;
        unset($configToSave['token']);
        
        file_put_contents($configFile, json_encode($configToSave, JSON_PRETTY_PRINT));
    }
    
    private function successResponse($message, $data = []) {
        return [
            'success' => true,
            'message' => $message,
            'data' => $data,
            'timestamp' => time()
        ];
    }
    
    private function errorResponse($message, $code = 400) {
        http_response_code($code);
        return [
            'success' => false,
            'error' => $message,
            'timestamp' => time()
        ];
    }
}

$api = new DiscordRPCAPI();
echo json_encode($api->handleRequest(), JSON_PRETTY_PRINT);
?>