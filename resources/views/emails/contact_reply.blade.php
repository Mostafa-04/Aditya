<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
</head>
<body style="font-family: Arial, sans-serif">

    <h3>Bonjour {{ $contact->prenom }} {{ $contact->nom }},</h3>

    <p>Merci pour votre message :</p>

    <blockquote>
        {{ $contact->message }}
    </blockquote>

    <p><strong>Réponse :</strong></p>

    <blockquote>
        {{ $reponse }}
    </blockquote>

    <p>
        Cordialement,<br>
        <strong>Aditya Team</strong>
    </p>

</body>
</html>
