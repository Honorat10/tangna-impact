<?php
/**
 * TANGNA IMPACT S.I.S. | Modèle de configuration SMTP & Anti-spam (LWS)
 *
 * 1. Copiez ce fichier en `config.php` sur votre hébergement LWS (ne JAMAIS commiter `config.php`).
 * 2. Renseignez le mot de passe de `noreply@tg-impact.lu` et la clé secrète Cloudflare Turnstile.
 */

return [
    'smtp' => [
        // Serveur sortant LWS (vérifiez dans cPanel > Comptes de messagerie > Connect Devices)
        'host'       => 'mail.tg-impact.lu',
        'port'       => 465,                 // 465 (SMTPS / SSL) ou 587 (STARTTLS)
        'encryption' => 'ssl',               // 'ssl' pour 465, 'tls' pour 587
        'username'   => 'noreply@tg-impact.lu',
        'password'   => 'REMPLACER_PAR_MOT_DE_PASSE_NOREPLY',
    ],

    'mail' => [
        'from_email' => 'noreply@tg-impact.lu',
        'from_name'  => 'TANGNA IMPACT S.I.S. (Site Web)',
        'to_email'   => 'contact@tg-impact.lu',
        'to_name'    => 'Équipe TANGNA IMPACT S.I.S.',
    ],

    'turnstile' => [
        // Clé secrète obtenue sur https://dash.cloudflare.com/?to=/:account/turnstile
        'secret_key'        => 'REMPLACER_PAR_CLE_SECRETE_CLOUDFLARE',
        'allowed_hostnames' => ['www.tg-impact.lu', 'tg-impact.lu'],
    ],

    'security' => [
        'allowed_origins'  => [
            'https://www.tg-impact.lu',
            'https://tg-impact.lu',
        ],
        'min_fill_seconds' => 3,      // Délai minimal humain avant soumission
        'max_form_age'     => 14400,  // 4 heures max par session de formulaire
        'rate_limit_max'   => 5,      // Max 5 envois par IP
        'rate_limit_window'=> 3600,   // Par fenêtre d'1 heure (en secondes)
    ],
];
