<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Projet;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProjetController extends Controller
{
    public function indexAdmin()
    {
        $projets = Projet::where('status', true)->latest()->get()->toArray();
        return Inertia::render('Admin/Projets', [
            'projets' => $projets
        ]);
    }


    public function index(){
                $projets = Projet::where('status', true)->latest()->get()->toArray();
        return Inertia::render('Client/page', [
            'projets' => $projets
        ]);
    }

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

        $project = Projet::create($data);

        return Inertia::location(route('projets.admin'));
    }

public function update(Request $request, $id)
{
    $project = Projet::findOrFail($id);

    $data = $request->validate([
        'nom' => 'required|string|max:255',
        'description' => 'required|string',
        'image' => 'nullable|image|max:2048',
    ]);

    // ✅ فقط إذا وُجدت صورة
    if ($request->hasFile('image')) {
        $data['image'] = $request->file('image')->store('projets', 'public');
    } else {
        // ❌ لا نلمس image
        unset($data['image']);
    }

    $project->update($data);

return Inertia::location(route('projets.admin'));
}



    public function destroy($id)
    {
        $project = Projet::findOrFail($id);
        $project->update(['status' => false]);
        return Inertia::location(route('projets.admin'));
    }

        public function archive()
    {
        $projets = Projet::where('status', false)->latest()->get();
        return Inertia::render('Admin/ProjetsArchives', [
            'projets' => $projets
        ]);
    }
        public function modifierStatus($id)
    {
        $project = Projet::findOrFail($id);
        $project->update(['status' => true]);
        
        return Inertia::location(route('projetsarch.admin'));
    }

        public function show($id)
    {
        
            $projets = Projet::where('status', true)->findOrFail($id);
            return Inertia::render('Pages/Client/projetDetails', [
                'projets' => $projets
            ]);
    }

    // Dans ProjetController.php
public function bulkDestroy(Request $request)
{
    $ids = $request->input('ids', []);

    if (empty($ids)) {
        return back()->withErrors([
            'message' => 'Aucun projet sélectionné'
        ]);
    }

    // Archiver les projets
    Projet::whereIn('id', $ids)->update([
        'status' => false
    ]);

    return redirect()
    ->route('projets.admin')
        ->with('success', count($ids) . ' projet(s) archivé(s) avec succès');
}

public function bulkArchive(Request $request)
{
    $ids = $request->input('ids', []);

    if (empty($ids)) {
        return back()->withErrors([
            'message' => 'Aucun projet sélectionné'
        ]);
    }

    // Archiver les projets
    Projet::whereIn('id', $ids)->update([
        'status' => true
    ]);

    return redirect()
    ->route('projetsarch.admin')
        ->with('success', count($ids) . ' projet(s) desarchivé(s) avec succès');
}

}
