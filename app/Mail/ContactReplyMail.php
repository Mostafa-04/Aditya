<?php

namespace App\Mail;

use App\Models\Contact;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ContactReplyMail extends Mailable
{
    use Queueable, SerializesModels;

    public $contact;
    public $reponse;

    public function __construct(Contact $contact, $reponse)
    {
        $this->contact = $contact;
        $this->reponse = $reponse;
    }

    public function build()
    {
        return $this
            ->subject('Réponse à votre message')
            ->view('emails.contact_reply');
    }
}
