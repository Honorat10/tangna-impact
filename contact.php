<?php
declare(strict_types=1);

/**
 * TANGNA IMPACT S.I.S. | Endpoint d'envoi de formulaire de contact (LWS / PHP + PHPMailer)
 * Protections anti-spam intégrées :
 *  1. Double pot de miel (honeypot) silencieux
 *  2. Vérification du temps minimal de remplissage humain (form_ts)
 *  3. Limitation de débit (rate-limiting par adresse IP)
 *  4. Vérification de l'origine HTTP (Origin / Referer)
 *  5. Vérification serveur Cloudflare Turnstile (Verify you are human)
 *  6. Validation stricte, limites de longueur et protection contre l'injection d'en-têtes
 */

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function json_response(int $statusCode, array $payload): never
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    json_response(405, [
        'ok' => false,
        'error' => 'Méthode non autorisée.',
    ]);
}

// Charger la configuration privée (hors dépôt Git)
$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
    json_response(500, [
        'ok' => false,
        'error' => 'Configuration serveur manquante. Merci de nous écrire directement à contact@tg-impact.lu.',
    ]);
}
$config = require $configPath;

// 1. Vérification Origin / Referer (anti-CSRF et anti-soumission externe)
$allowedOrigins = $config['security']['allowed_origins'] ?? ['https://www.tg-impact.lu', 'https://tg-impact.lu'];
$origin = trim((string) ($_SERVER['HTTP_ORIGIN'] ?? ''));
$referer = trim((string) ($_SERVER['HTTP_REFERER'] ?? ''));

if ($origin !== '') {
    $originAllowed = in_array(rtrim($origin, '/'), $allowedOrigins, true);
    if (!$originAllowed) {
        json_response(403, [
            'ok' => false,
            'error' => 'Origine de la requête non autorisée.',
        ]);
    }
} elseif ($referer !== '') {
    $refererAllowed = false;
    foreach ($allowedOrigins as $allowed) {
        if (str_starts_with($referer, $allowed)) {
            $refererAllowed = true;
            break;
        }
    }
    if (!$refererAllowed) {
        json_response(403, [
            'ok' => false,
            'error' => 'Source de la requête non autorisée.',
        ]);
    }
}

// 2. Double pot de miel (Honeypot) : si un bot remplit un champ piège, on renvoie un faux succès silencieux
$honeypot1 = trim((string) ($_POST['website'] ?? ''));
$honeypot2 = trim((string) ($_POST['company_fax'] ?? ''));
if ($honeypot1 !== '' || $honeypot2 !== '') {
    json_response(200, [
        'ok' => true,
        'message' => 'Votre demande a bien été transmise.',
    ]);
}

// 3. Temps minimal de remplissage humain
$formTs = (int) ($_POST['form_ts'] ?? 0);
$now = time();
$minFill = (int) ($config['security']['min_fill_seconds'] ?? 3);
$maxAge = (int) ($config['security']['max_form_age'] ?? 14400);

if ($formTs <= 0 || ($now - $formTs) < $minFill || ($now - $formTs) > $maxAge) {
    json_response(400, [
        'ok' => false,
        'error' => 'La validation de sécurité du formulaire a expiré ou a été trop rapide. Merci de réessayer.',
    ]);
}

// 4. Rate-limiting par IP (fenêtre glissante)
$clientIp = (string) ($_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown');
$rateMax = (int) ($config['security']['rate_limit_max'] ?? 5);
$rateWindow = (int) ($config['security']['rate_limit_window'] ?? 3600);
$rateFile = sys_get_temp_dir() . '/tangna_rl_' . hash('sha256', $clientIp . '|tangna-impact') . '.json';

$timestamps = [];
if (is_file($rateFile)) {
    $raw = @file_get_contents($rateFile);
    if (is_string($raw)) {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            $timestamps = array_values(array_filter(
                $decoded,
                static fn($ts): bool => is_int($ts) && ($now - $ts) < $rateWindow
            ));
        }
    }
}

if (count($timestamps) >= $rateMax) {
    json_response(429, [
        'ok' => false,
        'error' => 'Trop de demandes envoyées récemment. Merci de patienter ou de nous appeler au +352 621 529 992.',
    ]);
}

// 5. Vérification serveur Cloudflare Turnstile
$turnstileSecret = trim((string) ($config['turnstile']['secret_key'] ?? ''));
$turnstileToken = trim((string) ($_POST['cf-turnstile-response'] ?? ''));

if ($turnstileSecret !== '' && !str_starts_with($turnstileSecret, 'REMPLACER_')) {
    if ($turnstileToken === '') {
        json_response(400, [
            'ok' => false,
            'error' => 'Merci de valider la vérification anti-robot Cloudflare avant d’envoyer votre demande.',
        ]);
    }

    $verifyBody = http_build_query([
        'secret'   => $turnstileSecret,
        'response' => $turnstileToken,
        'remoteip' => $clientIp,
    ]);

    $verifyRaw = false;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $verifyBody,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 8,
            CURLOPT_SSL_VERIFYPEER => true,
        ]);
        $verifyRaw = curl_exec($ch);
        curl_close($ch);
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method'  => 'POST',
                'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
                'content' => $verifyBody,
                'timeout' => 8,
            ],
        ]);
        $verifyRaw = @file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, $ctx);
    }

    $verifyJson = is_string($verifyRaw) ? json_decode($verifyRaw, true) : null;
    $allowedHosts = $config['turnstile']['allowed_hostnames'] ?? ['www.tg-impact.lu', 'tg-impact.lu'];
    $hostOk = empty($verifyJson['hostname']) || in_array((string) $verifyJson['hostname'], $allowedHosts, true);

    if (!is_array($verifyJson) || empty($verifyJson['success']) || !$hostOk) {
        json_response(400, [
            'ok' => false,
            'error' => 'La vérification Cloudflare n’a pas pu être confirmée. Merci de revalider la case anti-robot.',
        ]);
    }
}

// 6. Nettoyage et validation stricte des champs
$stripHeaders = static fn(string $v): string => trim(preg_replace('/[\r\n]+/', ' ', $v) ?? '');

$fullName = $stripHeaders((string) ($_POST['fullName'] ?? ''));
$email = $stripHeaders((string) ($_POST['email'] ?? ''));
$phone = $stripHeaders((string) ($_POST['phone'] ?? ''));
$structure = $stripHeaders((string) ($_POST['structure'] ?? ''));
$message = trim((string) ($_POST['message'] ?? ''));
$preferential = !empty($_POST['preferential']);

$allowedStructures = [
    'Porteur de projet / Création',
    'Société commerciale',
    'Société financière',
    'ASBL / ONG / Fondation',
    'Indépendant',
    'Personne physique',
];

$allowedNeeds = [
    "Création d'entreprise",
    'Comptabilité & Consolidation',
    'Fiscalité & TVA',
    'Reporting & Pilotage',
    'Digitalisation & RGPD',
    'Voix Invisibles™',
];

$rawNeeds = $_POST['needs'] ?? [];
if (!is_array($rawNeeds)) {
    $rawNeeds = [$rawNeeds];
}
$selectedNeeds = array_values(array_filter(
    array_map(static fn($n): string => trim((string) $n), $rawNeeds),
    static fn(string $n): bool => in_array($n, $allowedNeeds, true)
));

$errors = [];
if ($fullName === '' || mb_strlen($fullName) > 120) {
    $errors[] = 'votre nom et prénom';
}
if ($email === '' || mb_strlen($email) > 180 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'une adresse email valide';
}
if (!in_array($structure, $allowedStructures, true)) {
    $errors[] = 'votre profil de structure';
}
if (mb_strlen($phone) > 40) {
    $errors[] = 'un numéro de téléphone valide';
}
if (mb_strlen($message) > 4000) {
    $errors[] = 'un message plus concis (4 000 caractères maximum)';
}

// Vérification anti-spam de contenu (trop de liens URL dans le message = spam typique)
if ($message !== '' && preg_match_all('/https?:\/\//i', $message) > 3) {
    json_response(400, [
        'ok' => false,
        'error' => 'Votre message contient trop de liens externes.',
    ]);
}

if (!empty($errors)) {
    json_response(422, [
        'ok' => false,
        'error' => 'Merci de renseigner ' . implode(', ', $errors) . '.',
    ]);
}

// Vérifier que le domaine de l'email dispose d'un enregistrement MX ou A
$emailDomain = substr(strrchr($email, '@') ?: '', 1);
if ($emailDomain !== '' && function_exists('checkdnsrr') && !checkdnsrr($emailDomain, 'MX') && !checkdnsrr($emailDomain, 'A')) {
    json_response(422, [
        'ok' => false,
        'error' => 'Le domaine de votre adresse email semble invalide. Merci de vérifier votre saisie.',
    ]);
}

// Enregistrer l'envoi dans le rate-limiter
$timestamps[] = $now;
@file_put_contents($rateFile, json_encode($timestamps), LOCK_EX);

// 7. Envoi via PHPMailer (SMTP authentifié LWS)
require_once __DIR__ . '/lib/phpmailer/Exception.php';
require_once __DIR__ . '/lib/phpmailer/PHPMailer.php';
require_once __DIR__ . '/lib/phpmailer/SMTP.php';

use PHPMailer\PHPMailer\Exception as MailException;
use PHPMailer\PHPMailer\PHPMailer;

$needsText = !empty($selectedNeeds) ? implode(', ', $selectedNeeds) : 'À préciser ensemble';
$sisText = $preferential
    ? 'Oui, souhaite vérifier son éligibilité à la tarification préférentielle S.I.S.'
    : 'Tarification standard sur devis';

$safe = static fn(string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

$subject = sprintf("Demande d'accompagnement : %s (%s)", $fullName, $structure);

$plainLines = [
    'Nouvelle demande depuis le site www.tg-impact.lu',
    str_repeat('-', 50),
    'Nom / Prénom : ' . $fullName,
    'Email : ' . $email,
    'Téléphone : ' . ($phone !== '' ? $phone : 'Non renseigné'),
    'Profil : ' . $structure,
    'Pôles concernés : ' . $needsText,
    'Tarification préférentielle S.I.S. : ' . $sisText,
    '',
    'Contexte / Précisions :',
    $message !== '' ? $message : '(Aucune précision complémentaire)',
];
$plainBody = implode("\n", $plainLines);

$htmlBody = '<!DOCTYPE html><html lang="fr"><body style="margin:0;padding:24px;background:#F6F8FC;font-family:Arial,Helvetica,sans-serif;color:#0F172A;">'
    . '<div style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">'
    . '<div style="background:#06174B;color:#FFFFFF;padding:20px 24px;">'
    . '<p style="margin:0;font-size:12px;color:#F4B853;font-weight:bold;">TANGNA IMPACT S.I.S. | Nouveau contact site web</p>'
    . '<h1 style="margin:6px 0 0;font-size:18px;font-weight:bold;">Demande de ' . $safe($fullName) . '</h1>'
    . '</div>'
    . '<div style="padding:24px;font-size:14px;line-height:1.6;">'
    . '<table style="width:100%;border-collapse:collapse;">'
    . '<tr><td style="padding:8px 0;color:#475569;width:190px;vertical-align:top;"><strong>Nom / Prénom</strong></td><td style="padding:8px 0;">' . $safe($fullName) . '</td></tr>'
    . '<tr><td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Email</strong></td><td style="padding:8px 0;"><a href="mailto:' . $safe($email) . '" style="color:#0A2472;">' . $safe($email) . '</a></td></tr>'
    . '<tr><td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Téléphone</strong></td><td style="padding:8px 0;">' . ($phone !== '' ? $safe($phone) : 'Non renseigné') . '</td></tr>'
    . '<tr><td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Profil</strong></td><td style="padding:8px 0;">' . $safe($structure) . '</td></tr>'
    . '<tr><td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Pôles concernés</strong></td><td style="padding:8px 0;">' . $safe($needsText) . '</td></tr>'
    . '<tr><td style="padding:8px 0;color:#475569;vertical-align:top;"><strong>Tarification S.I.S.</strong></td><td style="padding:8px 0;">' . $safe($sisText) . '</td></tr>'
    . '</table>'
    . '<div style="margin-top:18px;padding:16px;background:#F6F8FC;border-radius:6px;border:1px solid #E2E8F0;">'
    . '<p style="margin:0 0 6px;font-size:12px;color:#475569;font-weight:bold;">Contexte / Précisions</p>'
    . '<p style="margin:0;white-space:pre-line;">' . ($message !== '' ? $safe($message) : '(Aucune précision complémentaire)') . '</p>'
    . '</div>'
    . '</div>'
    . '</div></body></html>';

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host       = (string) ($config['smtp']['host'] ?? 'mail.tg-impact.lu');
    $mail->SMTPAuth   = true;
    $mail->Username   = (string) ($config['smtp']['username'] ?? 'noreply@tg-impact.lu');
    $mail->Password   = (string) ($config['smtp']['password'] ?? '');
    $mail->Port       = (int) ($config['smtp']['port'] ?? 465);
    $mail->CharSet    = PHPMailer::CHARSET_UTF8;

    $enc = strtolower((string) ($config['smtp']['encryption'] ?? 'ssl'));
    $mail->SMTPSecure = ($enc === 'tls' || $enc === 'starttls')
        ? PHPMailer::ENCRYPTION_STARTTLS
        : PHPMailer::ENCRYPTION_SMTPS;

    $mail->setFrom(
        (string) ($config['mail']['from_email'] ?? 'noreply@tg-impact.lu'),
        (string) ($config['mail']['from_name'] ?? 'TANGNA IMPACT S.I.S.')
    );
    $mail->addAddress(
        (string) ($config['mail']['to_email'] ?? 'contact@tg-impact.lu'),
        (string) ($config['mail']['to_name'] ?? 'TANGNA IMPACT S.I.S.')
    );
    $mail->addReplyTo($email, $fullName);

    $mail->isHTML(true);
    $mail->Subject = $subject;
    $mail->Body    = $htmlBody;
    $mail->AltBody = $plainBody;

    $mail->send();

    json_response(200, [
        'ok'      => true,
        'message' => 'Votre demande a bien été envoyée à notre équipe. Nous vous répondrons dans les meilleurs délais.',
        'summary' => sprintf(
            '%s | %s | %s%s',
            $fullName,
            $structure,
            $needsText,
            $preferential ? ' | Demande tarification préférentielle S.I.S.' : ''
        ),
    ]);
} catch (MailException $e) {
    error_log('[TANGNA CONTACT SMTP ERROR] ' . $e->getMessage());
    json_response(500, [
        'ok'    => false,
        'error' => "L'envoi automatique a échoué temporairement. Vous pouvez nous écrire directement à contact@tg-impact.lu ou appeler le +352 621 529 992.",
    ]);
}
