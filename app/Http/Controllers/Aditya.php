<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

use App\Models\Contact;
use App\Mail\ContactReplyMail;

class Aditya extends Controller
{
    /**
     * Display a listing of active contacts for the admin panel.
     *
     * @return \Inertia\Response
     */
    public function indexContact()
    {
        $contacts = Contact::where('status', true)->latest()->get();

        return Inertia::render('Admin/Contacts', [
            'contacts' => $contacts,
        ]);
    }

    /**
     * Store a new contact message from the client.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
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

        Contact::create([
            'nom' => $validated['nom'],
            'prenom' => $validated['prenom'],
            'email' => $validated['email'],
            'sujet' => $validated['sujet'],
            'message' => $validated['message'],
            'status' => true,
        ]);

        return redirect()->back()->with('success', 'Message envoyé avec succès!');
    }

    /**
     * Display a single active contact for the admin panel.
     *
     * @param  int  $id
     * @return \Inertia\Response
     */
    public function showContact($id)
    {
        $contact = Contact::where('status', true)->findOrFail($id);

        return Inertia::render('Admin/Contacts', [
            'contact' => $contact,
        ]);
    }

    /**
     * Soft delete (archive) a contact by setting its status to false.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function destroyContact($id)
    {
        $contact = Contact::findOrFail($id);
        $contact->update(['status' => false]);

        return Inertia::location(route('contacts'));
    }

    /**
     * Reply to a contact message via email and archive it.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function reply(Request $request, $id)
    {
        $request->validate([
            'reponse' => 'required|string',
        ]);

        $contact = Contact::findOrFail($id);

        Mail::to($contact->email)->send(
            new ContactReplyMail($contact, $request->reponse)
        );

        $contact->update(['status' => false]);

        return redirect()->route('contacts');
    }

    /**
     * Restore a contact by setting its status to true.
     *
     * @param  int  $id
     * @return \Illuminate\Http\Response
     */
    public function modifierStatus($id)
    {
        $contact = Contact::findOrFail($id);
        $contact->update(['status' => true]);

        return Inertia::location(route('contacts.archive'));    
    }

    /**
     * Display a listing of archived contacts.
     *
     * @return \Inertia\Response
     */
    public function archive()
    {
        $contacts = Contact::where('status', false)->latest()->get();

        return Inertia::render('Admin/ContactsArch', [
            'contacts' => $contacts,
        ]);
    }

    /**
     * Soft delete multiple contacts (bulk archive).
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function bulkDestroy(Request $request)
    {
        $ids = $request->input('ids', []);

        if (empty($ids)) {
            return back()->withErrors([
                'message' => 'Aucun contact sélectionné',
            ]);
        }

        Contact::whereIn('id', $ids)->update(['status' => false]);

        return redirect()->route('contacts')
            ->with('success', count($ids) . ' contact(s) archivé(s) avec succès');
    }

    /**
     * Restore multiple archived contacts (bulk unarchive).
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function bulkArchive(Request $request)
    {
        $ids = $request->input('ids', []);

        if (empty($ids)) {
            return back()->withErrors([
                'message' => 'Aucun contact sélectionné',
            ]);
        }

        Contact::whereIn('id', $ids)->update(['status' => true]);

        return redirect()->route('contacts.archive')
            ->with('success', count($ids) . ' contact(s) désarchivé(s) avec succès');
    }
}
