<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Projet;
use Illuminate\Http\Request;

class ProjetController extends Controller
{
    /**
     * Display a listing of active projects for the admin panel.
     *
     * @return \Inertia\Response
     */
    public function indexAdmin()
    {
        $projets = Projet::where('status', true)->latest()->get()->toArray();

        return Inertia::render('Admin/Projets', [
            'projets' => $projets,
        ]);
    }

    /**
     * Display a listing of active projects for the client page.
     *
     * @return \Inertia\Response
     */
    public function index()
    {
        $projets = Projet::where('status', true)->latest()->get()->toArray();

        return Inertia::render('Client/page', [
            'projets' => $projets,
        ]);
    }

    /**
     * Store a newly created project in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => 'required|string|max:100',
            'description' => 'required|string',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('projets', 'public');
        }

        $data['status'] = true;

        Projet::create($data);

        return redirect()->route('projets.admin');
    }

    /**
     * Update the specified project in storage.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  int  $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function update(Request $request, $id)
    {
        $project = Projet::findOrFail($id);

        $data = $request->validate([
            'nom' => 'required|string|max:255',
            'description' => 'required|string',
            'image' => 'nullable|image|max:2048',
        ]);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('projets', 'public');
        } else {
            unset($data['image']);
        }

        $project->update($data);

        return redirect()->route('projets.admin');
    }

    /**
     * Soft delete (archive) the specified project.
     *
     * @param  int  $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function destroy($id)
    {
        $project = Projet::findOrFail($id);
        $project->update(['status' => false]);

        return redirect()->route('projets.admin');
    }

    /**
     * Display a listing of archived projects.
     *
     * @return \Inertia\Response
     */
    public function archive()
    {
        $projets = Projet::where('status', false)->latest()->get();

        return Inertia::render('Admin/ProjetsArchives', [
            'projets' => $projets,
        ]);
    }

    /**
     * Restore the status of an archived project.
     *
     * @param  int  $id
     * @return \Illuminate\Http\RedirectResponse
     */
    public function modifierStatus($id)
    {
        $project = Projet::findOrFail($id);
        $project->update(['status' => true]);

        return redirect()->route('projets.archive.admin');
    }

    /**
     * Display the specified project details for the client page.
     *
     * @param  int  $id
     * @return \Inertia\Response
     */
    public function show($id)
    {
        $projets = Projet::where('status', true)->findOrFail($id);

        return Inertia::render('Pages/Client/projetDetails', [
            'projets' => $projets,
        ]);
    }

    /**
     * Soft delete multiple projects (bulk archive).
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function bulkDestroy(Request $request)
    {
        $ids = $request->input('ids', []);

        if (empty($ids)) {
            return back()->withErrors([
                'message' => 'Aucun projet sélectionné',
            ]);
        }

        Projet::whereIn('id', $ids)->update(['status' => false]);

        return redirect()->route('projets.admin')
            ->with('success', count($ids) . ' projet(s) archivé(s) avec succès');
    }

    /**
     * Restore multiple archived projects (bulk unarchive).
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function bulkArchive(Request $request)
    {
        $ids = $request->input('ids', []);

        if (empty($ids)) {
            return back()->withErrors([
                'message' => 'Aucun projet sélectionné',
            ]);
        }

        Projet::whereIn('id', $ids)->update(['status' => true]);

        return redirect()->route('projets.archive.admin')
            ->with('success', count($ids) . ' projet(s) désarchivé(s) avec succès');
    }
}
