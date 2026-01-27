<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Contact;
use App\Models\Projet;
use App\Mail\ContactReplyMail;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class Aditya extends Controller
{
    public function ee(){
        return Inertia::render('Client/exemple');
    }
        public function indexContact()
    {
        $contacts = Contact::where('status', true)->latest()->get();
        return Inertia::render('Admin/Contacts', [
            'contacts' => $contacts
        ]);
    }

    /**
     * Client : envoyer message
     * POST /api/contacts
     */
public function storeContact(Request $request)
{
    $validated = $request->validate([
        'nom' => 'required|string|max:100',
        'prenom' => 'required|string|max:100',
        'email' => 'required|email|max:255',
        'sujet' => 'required|string|max:150',
        'message' => 'required|string',
    ]);

    $contact = Contact::create([
        'nom' => $validated['nom'],
        'prenom' => $validated['prenom'],
        'email' => $validated['email'],
        'sujet' => $validated['sujet'],
        'message' => $validated['message'],
        'status' => true,
    ]);
    // أرسل JSON فقط
return redirect()->back()->with('success', 'Message envoyé avec succès!');

}


    /**
     * Admin : voir message
     * GET /api/contacts/{id}
     */
    public function showContact($id)
    {
        $contact=Contact::where('status', true)->findOrFail($id);
                return Inertia::render('Admin/Contacts', [
            'contact' => $contact
        ]);

    }
        /**
     * Admin : "supprimer" => status = false
     * DELETE /api/contacts/{id}
     */
    public function destroyContact($id)
    {
        $contact = Contact::findOrFail($id);

        $contact->update([
            'status' => false
        ]);

        return Inertia::location(route('contacts'));
    }
        public function reply(Request $request, $id)
    {
        $request->validate([
            'reponse' => 'required|string'
        ]);

        $contact = Contact::findOrFail($id);

        // إرسال الإيميل فقط (بدون تخزين)
        Mail::to($contact->email)->send(
            new ContactReplyMail($contact, $request->reponse)
        );
        $contact->update([
            'status' => false
        ]);

        return redirect()->route('contacts');
    }

        public function modifierStatus($id)
    {
        $contact = Contact::findOrFail($id);

        $contact->update([
            'status' => true
        ]);

        return Inertia::location(route('contacts.archive'));
    }
            public function archive()
    {
       
            $contacts = Contact::where('status', false)
                ->latest()
                ->get();
        
            return Inertia::render('Admin/ContactsArch', [
                'contacts' => $contacts
            ]);
    }
    public function bulkDestroy(Request $request)
{
    $ids = $request->input('ids', []);

    if (empty($ids)) {
        return back()->withErrors([
            'message' => 'Aucun contact sélectionné'
        ]);
    }

    // Archiver les contacts
    Contact::whereIn('id', $ids)->update([
        'status' => false
    ]);

    return redirect()
    ->route('contacts')
        ->with('success', count($ids) . ' projet(s) archivé(s) avec succès');
}
    public function bulkArchive(Request $request)
{
    $ids = $request->input('ids', []);

    if (empty($ids)) {
        return back()->withErrors([
            'message' => 'Aucun contact sélectionné'
        ]);
    }

    // Archiver les contacts
    Contact::whereIn('id', $ids)->update([
        'status' => true
    ]);

    return redirect()
    ->route('contacts.archive')
        ->with('success', count($ids) . ' projet(s) archivé(s) avec succès');
}
}
